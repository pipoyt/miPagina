
// src/pantallas/PantallaEditarUsuario.tsx
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../sql/supabaseClient";
import {
  EstadoUsuario,
  RolUsuario,
  RootStackParamList,
  Usuario,
} from "../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "EditarUsuario">;

export default function PantallaEditarUsuario({ navigation, route }: Props) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [rol, setRol] = useState<RolUsuario>("Usuario");
  const [estado, setEstado] = useState<EstadoUsuario>("Activo");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarUsuario = async () => {
      const { data, error } = await supabase
        .from("usuarios")
        .select("*")
        .eq("id", route.params.usuarioId)
        .single();

      if (!error && data) {
        const u = data as Usuario;
        setUsuario(u);
        setNombre(u.nombre);
        setCorreo(u.correo);
        setRol(u.rol);
        setEstado(u.estado);
      }
      setLoading(false);
    };

    cargarUsuario();
  }, [route.params.usuarioId]);

  const guardarCambios = async () => {
    if (!usuario) return;

    if (!nombre.trim()) {
      Alert.alert("Campos incompletos", "El nombre no puede estar vacío.");
      return;
    }

    // Evitar que un administrador se quite el acceso a sí mismo
    const { data: sesion } = await supabase.auth.getSession();
    if (
      sesion.session?.user.id === usuario.id &&
      (rol !== "Administrador" || estado !== "Activo")
    ) {
      Alert.alert(
        "Acción no permitida",
        "No puedes quitarte tu propio rol de administrador ni desactivar tu cuenta.",
      );
      return;
    }

    const correoLimpio = correo.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      Alert.alert("Correo inválido", "Ingresa un correo válido.");
      return;
    }
    if (password && password.length < 6) {
      Alert.alert(
        "Contraseña inválida",
        "La nueva contraseña debe tener al menos 6 caracteres.",
      );
      return;
    }

    // La función SQL `editar_usuario` valida que quien llama sea administrador
    // y actualiza a la vez la cuenta (Auth) y el perfil.
    const { error } = await supabase.rpc("editar_usuario", {
      p_id: usuario.id,
      p_nombre: nombre.trim(),
      p_correo: correoLimpio,
      p_rol: rol,
      p_estado: estado,
      p_password: password ? password : null,
    });

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    Alert.alert(
      "Cambios guardados",
      "La información se actualizó correctamente.",
      [{ text: "Aceptar", onPress: () => navigation.goBack() }],
    );
  };

  // Opcional: enviar correo para que el usuario restablezca su contraseña.
  // El usuario recibirá un enlace por email; NO cambia la contraseña aquí directamente.
  const enviarResetPassword = async () => {
    if (!usuario) return;
    const { error } = await supabase.auth.resetPasswordForEmail(usuario.correo);
    if (error) {
      Alert.alert("Error", error.message);
    } else {
      Alert.alert(
        "Correo enviado",
        `Se envió un enlace a ${usuario.correo} para restablecer la contraseña.`,
      );
    }
  };

  if (loading) return null;
  if (!usuario) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Usuario no encontrado</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>‹ Volver</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Editar usuario</Text>
      <Text style={styles.subtitle}>Modifica la información de la cuenta.</Text>

      <View style={styles.form}>
        <Text style={styles.label}>Nombre completo</Text>
        <TextInput
          style={styles.input}
          value={nombre}
          onChangeText={setNombre}
        />

        <Text style={styles.label}>Correo electrónico</Text>
        <TextInput
          style={styles.input}
          value={correo}
          onChangeText={setCorreo}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>Nueva contraseña (opcional)</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Déjala vacía para no cambiarla"
          placeholderTextColor="#999"
          secureTextEntry
          autoCapitalize="none"
        />

        {/* Botón opcional para restablecer contraseña vía email */}
        <TouchableOpacity
          style={styles.resetButton}
          onPress={enviarResetPassword}
        >
          <Text style={styles.resetText}>
            Enviar enlace de restablecimiento
          </Text>
        </TouchableOpacity>

        <Text style={styles.label}>Rol</Text>
        <View style={styles.options}>
          {(["Usuario", "Administrador"] as RolUsuario[]).map((opcion) => (
            <TouchableOpacity
              key={opcion}
              style={[styles.option, rol === opcion && styles.selected]}
              onPress={() => setRol(opcion)}
            >
              <Text
                style={[
                  styles.optionText,
                  rol === opcion && styles.selectedText,
                ]}
              >
                {opcion}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Estado de la cuenta</Text>
        <View style={styles.options}>
          {(["Activo", "Inactivo"] as EstadoUsuario[]).map((opcion) => (
            <TouchableOpacity
              key={opcion}
              style={[styles.option, estado === opcion && styles.selected]}
              onPress={() => setEstado(opcion)}
            >
              <Text
                style={[
                  styles.optionText,
                  estado === opcion && styles.selectedText,
                ]}
              >
                {opcion}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={guardarCambios}>
          <Text style={styles.saveText}>Guardar cambios</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF7FC",
  },
  content: {
    padding: 22,
    paddingTop: 45,
    paddingBottom: 35,
  },
  back: {
    color: "#8B69A9",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 25,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#75558F",
  },
  subtitle: {
    color: "#888",
    marginTop: 7,
    marginBottom: 25,
  },
  form: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5D9ED",
  },
  label: {
    color: "#44394D",
    fontWeight: "600",
    fontSize: 13,
    marginTop: 16,
    marginBottom: 9,
  },
  input: {
    backgroundColor: "#FAF7FC",
    padding: 13,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: "#E5D9ED",
    color: "#29232F",
  },
  inputReadonly: {
    opacity: 0.65,
  },
  helper: {
    color: "#888",
    fontSize: 11,
    marginTop: 6,
  },
  resetButton: {
    marginTop: 14,
    paddingVertical: 12,
    borderRadius: 7,
    backgroundColor: "#F3EAF8",
    alignItems: "center",
  },
  resetText: {
    color: "#8B69A9",
    fontWeight: "600",
    fontSize: 12,
  },
  options: {
    flexDirection: "row",
    gap: 10,
  },
  option: {
    flex: 1,
    backgroundColor: "#FAF7FC",
    padding: 13,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: "#E5D9ED",
    alignItems: "center",
  },
  selected: {
    backgroundColor: "#8B69A9",
    borderColor: "#8B69A9",
  },
  optionText: {
    color: "#555",
    fontSize: 12,
    fontWeight: "600",
  },
  selectedText: {
    color: "#FFFFFF",
  },
  saveButton: {
    backgroundColor: "#8B69A9",
    padding: 15,
    borderRadius: 7,
    alignItems: "center",
    marginTop: 28,
  },
  saveText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  cancelButton: {
    padding: 14,
    alignItems: "center",
  },
  cancelText: {
    color: "#C58BB1",
    fontWeight: "600",
  },
});
