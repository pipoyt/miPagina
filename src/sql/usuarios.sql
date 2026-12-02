-- =====================================================================
-- MiApp · Supabase · USUARIOS (registro + edición + baja/alta + borrado)
-- Pegar completo en: Supabase > SQL Editor > New query > Run
-- Es idempotente: se puede ejecutar varias veces sin romper nada.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) TABLA  (id = el mismo id del usuario en Supabase Auth)
-- ---------------------------------------------------------------------
create table if not exists public.usuarios (
  id         uuid primary key references auth.users(id) on delete cascade,
  nombre     text        not null,
  correo     text        not null,
  rol        text        not null default 'Usuario',
  estado     text        not null default 'Activo',
  created_at timestamptz not null default now()
);

alter table public.usuarios add column if not exists rol    text not null default 'Usuario';
alter table public.usuarios add column if not exists estado text not null default 'Activo';

alter table public.usuarios drop constraint if exists usuarios_rol_check;
alter table public.usuarios add  constraint usuarios_rol_check
  check (rol in ('Administrador', 'Usuario'));

alter table public.usuarios drop constraint if exists usuarios_estado_check;
alter table public.usuarios add  constraint usuarios_estado_check
  check (estado in ('Activo', 'Inactivo'));

-- ---------------------------------------------------------------------
-- 2) ¿QUIÉN ES ADMIN?  (security definer evita recursión con RLS)
-- ---------------------------------------------------------------------
create or replace function public.es_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.usuarios
    where id = auth.uid() and rol = 'Administrador' and estado = 'Activo'
  );
$$;

-- ---------------------------------------------------------------------
-- 3) REGISTRO: al crear una cuenta en Auth se crea su perfil solo.
--    Siempre entra como "Usuario" (nadie puede auto-asignarse admin).
-- ---------------------------------------------------------------------
create or replace function public.crear_perfil_usuario()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.usuarios (id, nombre, correo, rol, estado)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nombre'), ''), split_part(new.email, '@', 1)),
    lower(new.email),
    'Usuario',
    'Activo'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.crear_perfil_usuario();

-- Si el correo cambia en Auth, se refleja en el perfil
create or replace function public.sincronizar_correo()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  update public.usuarios set correo = lower(new.email) where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.sincronizar_correo();

-- ---------------------------------------------------------------------
-- 4) EDICIÓN: permisos (RLS)
--    · Cada quien ve su perfil; el admin ve todos.
--    · Cada quien edita SU nombre; el admin edita cualquiera.
--    · No hay INSERT/DELETE directos (se hacen por trigger y por RPC).
-- ---------------------------------------------------------------------
alter table public.usuarios enable row level security;

drop policy if exists "usuarios_select"       on public.usuarios;
drop policy if exists "usuarios_update_admin" on public.usuarios;
drop policy if exists "usuarios_update_self"  on public.usuarios;

create policy "usuarios_select" on public.usuarios
  for select to authenticated
  using (id = auth.uid() or public.es_admin());

create policy "usuarios_update_admin" on public.usuarios
  for update to authenticated
  using (public.es_admin())
  with check (public.es_admin());

create policy "usuarios_update_self" on public.usuarios
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Candado: un usuario normal NO puede cambiarse rol, estado, id ni correo
create or replace function public.proteger_campos_usuario()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  -- Llamadas internas (service_role / SQL Editor) no pasan por aquí
  if auth.uid() is null or public.es_admin() then
    return new;
  end if;

  if new.id     is distinct from old.id
  or new.rol    is distinct from old.rol
  or new.estado is distinct from old.estado
  or (new.correo is distinct from old.correo and pg_trigger_depth() = 1) then
    raise exception 'No tienes permiso para modificar rol, estado o correo';
  end if;
  return new;
end;
$$;

drop trigger if exists proteger_campos_usuario on public.usuarios;
create trigger proteger_campos_usuario
  before update on public.usuarios
  for each row execute function public.proteger_campos_usuario();

-- ---------------------------------------------------------------------
-- 5) DESACTIVAR = BLOQUEAR EL LOGIN
--    Al poner estado 'Inactivo' se banea la cuenta en Auth: ya no puede
--    iniciar sesión ni renovar su sesión. Al volver a 'Activo' se libera.
-- ---------------------------------------------------------------------
create or replace function public.aplicar_estado_en_auth()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  update auth.users
     set banned_until = case when new.estado = 'Inactivo' then 'infinity'::timestamptz else null end
   where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_usuario_estado_changed on public.usuarios;
create trigger on_usuario_estado_changed
  after update of estado on public.usuarios
  for each row
  when (old.estado is distinct from new.estado)
  execute function public.aplicar_estado_en_auth();

-- Sincroniza una sola vez los que ya estén Inactivos
update auth.users u
   set banned_until = 'infinity'
  from public.usuarios p
 where p.id = u.id and p.estado = 'Inactivo';

-- ---------------------------------------------------------------------
-- 6) EDITAR USUARIO COMPLETO (solo admin): nombre, correo, rol, estado
--    y, opcionalmente, contraseña nueva.
--    supabase.rpc('editar_usuario', { p_id, p_nombre, p_correo, p_rol, p_estado, p_password })
-- ---------------------------------------------------------------------
create or replace function public.editar_usuario(
  p_id       uuid,
  p_nombre   text,
  p_correo   text,
  p_rol      text,
  p_estado   text,
  p_password text default null
)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_correo text := lower(trim(p_correo));
begin
  if not public.es_admin() then
    raise exception 'Solo un administrador puede editar usuarios';
  end if;

  if nullif(trim(p_nombre), '') is null then
    raise exception 'El nombre no puede estar vacío';
  end if;
  if v_correo !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then
    raise exception 'Correo inválido';
  end if;
  if p_rol not in ('Administrador', 'Usuario') then
    raise exception 'Rol inválido';
  end if;
  if p_estado not in ('Activo', 'Inactivo') then
    raise exception 'Estado inválido';
  end if;
  if p_password is not null and length(p_password) < 6 then
    raise exception 'La contraseña debe tener al menos 6 caracteres';
  end if;

  if p_id = auth.uid() and (p_rol <> 'Administrador' or p_estado <> 'Activo') then
    raise exception 'No puedes quitarte tu propio rol de administrador ni desactivar tu cuenta';
  end if;

  if not exists (select 1 from public.usuarios where id = p_id) then
    raise exception 'Usuario no encontrado';
  end if;

  if exists (select 1 from auth.users where lower(email) = v_correo and id <> p_id) then
    raise exception 'Ese correo ya está en uso';
  end if;

  -- Cuenta de acceso (Auth)
  update auth.users
     set email = v_correo,
         encrypted_password = case
           when p_password is null then encrypted_password
           else extensions.crypt(p_password, extensions.gen_salt('bf'))
         end
   where id = p_id;

  update auth.identities
     set identity_data = jsonb_set(identity_data, '{email}', to_jsonb(v_correo))
   where user_id = p_id and provider = 'email';

  -- Perfil (los triggers sincronizan correo y bloqueo de login)
  update public.usuarios
     set nombre = trim(p_nombre),
         correo = v_correo,
         rol    = p_rol,
         estado = p_estado
   where id = p_id;
end;
$$;

-- ---------------------------------------------------------------------
-- 7) ELIMINAR USUARIO (solo admin)  ->  supabase.rpc('eliminar_usuario', { user_id })
-- ---------------------------------------------------------------------
create or replace function public.eliminar_usuario(user_id uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'Solo un administrador puede eliminar usuarios';
  end if;
  if user_id = auth.uid() then
    raise exception 'No puedes eliminar tu propia cuenta';
  end if;

  delete from auth.users where id = user_id;  -- borra en cascada el perfil
end;
$$;

-- Solo usuarios con sesión pueden llamar estas funciones
revoke all on function public.editar_usuario(uuid, text, text, text, text, text) from public, anon;
revoke all on function public.eliminar_usuario(uuid) from public, anon;
grant execute on function public.editar_usuario(uuid, text, text, text, text, text) to authenticated;
grant execute on function public.eliminar_usuario(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- 8) TU PRIMER ADMINISTRADOR
--    Regístrate en la app y luego ejecuta esto con TU correo:
-- ---------------------------------------------------------------------
-- update public.usuarios set rol = 'Administrador' where correo = 'tu-correo@ejemplo.com';

select id, nombre, correo, rol, estado from public.usuarios order by created_at;
