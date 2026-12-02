
// src/pantallas/PantallaRegistro.tsx
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../sql/supabaseClient";
import { RootStackParamList } from "../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Registro">;

export default function PantallaRegistro({ navigation }: Props) {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [loading, setLoading] = useState(false);

  const registrar = async () => {
    if (!nombre.trim() || !correo.trim() || !password || !confirmar) {
      Alert.alert("Error", "Completa todos los campos");
      return;
    }

    const correoLimpio = correo.trim().toLowerCase();
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio);

    if (!correoValido) {
      Alert.alert("Error", "Ingresa un correo válido");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "La contraseña debe tener mínimo 6 caracteres");
      return;
    }

    if (password !== confirmar) {
      Alert.alert("Error", "Las contraseñas no coinciden");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email: correoLimpio,
      password: password,
      options: { data: { nombre: nombre.trim() } },
    });

    setLoading(false);

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    if (data.user && data.user.identities?.length === 0) {
      Alert.alert("Correo registrado", "Ya existe una cuenta con ese correo.");
      return;
    }

    if (data.session) return;

    Alert.alert(
      "Revisa tu correo",
      "Te enviamos un enlace para confirmar tu cuenta. Después podrás iniciar sesión.",
      [
        {
          text: "Aceptar",
          onPress: () => navigation.navigate("InicioSesion"),
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Crear cuenta</Text>
      <Text style={styles.subtitle}>Regístrate para continuar</Text>

      <TextInput
        style={styles.input}
        placeholder="Nombre completo"
        placeholderTextColor="#A99EAE"
        value={nombre}
        onChangeText={setNombre}
      />

      <TextInput
        style={styles.input}
        placeholder="Correo electrónico"
        placeholderTextColor="#A99EAE"
        keyboardType="email-address"
        autoCapitalize="none"
        value={correo}
        onChangeText={setCorreo}
      />

      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        placeholderTextColor="#A99EAE"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TextInput
        style={styles.input}
        placeholder="Confirmar contraseña"
        placeholderTextColor="#A99EAE"
        secureTextEntry
        value={confirmar}
        onChangeText={setConfirmar}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={registrar}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Registrando..." : "Registrarme"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.link}>¿Ya tienes cuenta? Inicia sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 25,
    backgroundColor: "#FAF7FC",
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    color: "#8B69A9",
  },
  subtitle: {
    textAlign: "center",
    marginTop: 8,
    marginBottom: 30,
    color: "#A69BAE",
    fontSize: 14,
  },
  input: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#EDE3F5",
    color: "#29232F",
    fontSize: 14,
  },
  button: {
    backgroundColor: "#8B69A9",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 14,
  },
  link: {
    textAlign: "center",
    marginTop: 25,
    color: "#C58BB1",
    fontSize: 13,
    fontWeight: "600",
  },
});
