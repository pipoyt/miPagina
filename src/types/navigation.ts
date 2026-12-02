// src/types/navigation.ts
export type RolUsuario = "Administrador" | "Usuario";
export type EstadoUsuario = "Activo" | "Inactivo";

export type Usuario = {
  id: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
  estado: EstadoUsuario;
  created_at?: string;
};

export type RootStackParamList = {
  InicioSesion: undefined;
  Registro: undefined;
  Inicio: undefined;
  Usuarios: undefined;
  AgregarUsuario: undefined;
  DetalleUsuario: { usuarioId: string };
  EditarUsuario: { usuarioId: string };
};
