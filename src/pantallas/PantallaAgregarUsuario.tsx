// src/pantallas/PantallaAgregarUsuario.tsx
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { crearClienteTemporal, supabase } from "../sql/supabaseClient";
import { RolUsuario, RootStackParamList } from "../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "AgregarUsuario">;

export default function PantallaAgregarUsuario({ navigation }: Props) {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState<RolUsuario>("Usuario");

  const [loading, setLoading] = useState(false);

  const registrarUsuario = async () => {
    if (!nombre.trim() || !correo.trim() || !password.trim()) {
      Alert.alert("Campos incompletos", "Completa todos los campos.");
      return;
    }

    const correoLimpio = correo.trim().toLowerCase();
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio);
    if (!correoValido) {
      Alert.alert("Correo inválido", "Ingresa un correo válido.");
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        "Contraseña inválida",
        "La contraseña debe tener al menos 6 caracteres.",
      );
      return;
    }

    setLoading(true);
    try {
      // 1. Crear la cuenta con un cliente temporal para NO reemplazar
      //    la sesión del administrador que está usando la app.
      //    El perfil lo crea el trigger de la base de datos (rol "Usuario").
      const clienteTemp = crearClienteTemporal();
      const { data, error } = await clienteTemp.auth.signUp({
        email: correoLimpio,
        password: password,
        options: { data: { nombre: nombre.trim() } },
      });

      if (error) {
        Alert.alert("Error", error.message);
        return;
      }

      if (!data.user) {
        Alert.alert("Error", "No se pudo crear el usuario");
        return;
      }

      if (data.user.identities?.length === 0) {
        Alert.alert(
          "Correo registrado",
          "Ya existe una cuenta con ese correo.",
        );
        return;
      }

      // 2. Si se eligió "Administrador", el admin actual actualiza el rol
      //    (las políticas RLS solo se lo permiten a un administrador).
      if (rol === "Administrador") {
        const { data: actualizado, error: rolError } = await supabase
          .from("usuarios")
          .update({ rol })
          .eq("id", data.user.id)
          .select("id");

        if (rolError || !actualizado?.length) {
          Alert.alert(
            "Usuario creado",
            `La cuenta se creó, pero no se pudo asignar el rol de administrador. ${
              rolError?.message ??
              "Verifica que tengas permisos de administrador."
            }`,
          );
          return;
        }
      }

      Alert.alert("Usuario registrado", "El usuario se agregó correctamente.", [
        { text: "Aceptar", onPress: () => navigation.goBack() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>‹ Volver</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Nuevo usuario</Text>
      <Text style={styles.subtitle}>
        Completa la información para registrar una cuenta.
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>Nombre completo</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. Juan Pérez"
          placeholderTextColor="#999"
          value={nombre}
          onChangeText={setNombre}
        />

        <Text style={styles.label}>Correo electrónico</Text>
        <TextInput
          style={styles.input}
          placeholder="correo@ejemplo.com"
          placeholderTextColor="#999"
          keyboardType="email-address"
          autoCapitalize="none"
          value={correo}
          onChangeText={setCorreo}
        />

        <Text style={styles.label}>Contraseña</Text>
        <TextInput
          style={styles.input}
          placeholder="Mínimo 6 caracteres"
          placeholderTextColor="#999"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Text style={styles.label}>Rol del usuario</Text>

        <View style={styles.roles}>
          {(["Usuario", "Administrador"] as RolUsuario[]).map((opcion) => (
            <TouchableOpacity
              key={opcion}
              style={[styles.roleButton, rol === opcion && styles.roleSelected]}
              onPress={() => setRol(opcion)}
            >
              <Text
                style={[
                  styles.roleText,
                  rol === opcion && styles.roleTextSelected,
                ]}
              >
                {opcion}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.statusContainer}>
          <Text style={styles.statusLabel}>Estado inicial</Text>
          <Text style={styles.statusActive}>● Activo</Text>
        </View>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={registrarUsuario}
          disabled={loading}
        >
          <Text style={styles.saveText}>
            {loading ? "Registrando..." : "Registrar usuario"}
          </Text>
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
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 25,
  },
  title: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#75558F",
  },
  subtitle: {
    color: "#887F8F",
    fontSize: 13,
    marginTop: 8,
    marginBottom: 25,
  },
  form: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E5D9ED",
  },
  label: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#29232F",
    marginBottom: 9,
    marginTop: 15,
  },
  input: {
    backgroundColor: "#FAF7FC",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5D9ED",
    padding: 14,
    fontSize: 14,
    color: "#29232F",
  },
  roles: {
    flexDirection: "row",
    gap: 10,
  },
  roleButton: {
    flex: 1,
    padding: 13,
    borderRadius: 10,
    backgroundColor: "#F3EDF7",
    alignItems: "center",
  },
  roleSelected: {
    backgroundColor: "#8B69A9",
  },
  roleText: {
    color: "#665B6D",
    fontWeight: "600",
    fontSize: 12,
  },
  roleTextSelected: {
    color: "#FFFFFF",
  },
  statusContainer: {
    marginTop: 22,
    padding: 14,
    backgroundColor: "#F9EEF5",
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statusLabel: {
    color: "#665B6D",
    fontSize: 13,
  },
  statusActive: {
    color: "#8B69A9",
    fontSize: 13,
    fontWeight: "bold",
  },
  saveButton: {
    backgroundColor: "#8B69A9",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 25,
  },
  saveText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },
  cancelButton: {
    padding: 15,
    alignItems: "center",
    marginTop: 5,
  },
  cancelText: {
    color: "#C58BB1",
    fontWeight: "600",
  },
});