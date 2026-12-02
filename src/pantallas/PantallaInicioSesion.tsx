
// src/pantallas/PantallaInicioSesion.tsx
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

type Props = NativeStackScreenProps<RootStackParamList, "InicioSesion">;

export default function PantallaInicioSesion({ navigation }: Props) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const iniciarSesion = async () => {
    if (!correo.trim() || !password.trim()) {
      Alert.alert("Campos incompletos", "Completa todos los campos.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: correo.trim().toLowerCase(),
      password: password,
    });

    setLoading(false);

    if (error) {
      let mensaje = error.message;

      if (error.message === "Invalid login credentials") {
        mensaje = "Correo o contraseña incorrectos.";
      } else if (error.message === "Email not confirmed") {
        mensaje = "Debes confirmar tu correo antes de iniciar sesión.";
      } else if (error.message.toLowerCase().includes("banned")) {
        mensaje = "Tu cuenta está desactivada. Contacta al administrador.";
      }

      Alert.alert("Acceso denegado", mensaje);
    }

    // App.tsx detecta la sesión y cambia de pantalla automáticamente.
  };

  return (
    <View style={styles.container}>
      <View style={styles.encabezado}>
        <Text style={styles.title}>Bienvenido</Text>
      </View>

      <View style={styles.formulario}>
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
          placeholder="Ingresa tu contraseña"
          placeholderTextColor="#999"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={iniciarSesion}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Cargando..." : "Iniciar sesión"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Registro")}>
          <Text style={styles.link}>
            ¿No tienes cuenta? <Text style={styles.linkBold}>Regístrate</Text>
          </Text>
        </TouchableOpacity>
      </View>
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
  encabezado: {
    marginBottom: 35,
  },
  title: {
    fontSize: 31,
    fontWeight: "bold",
    textAlign: "center",
    color: "#75558F",
  },
  formulario: {
    width: "100%",
  },
  label: {
    color: "#44394D",
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E5D9ED",
    color: "#29232F",
  },
  button: {
    backgroundColor: "#8B69A9",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 5,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },
  link: {
    textAlign: "center",
    marginTop: 25,
    color: "#77717D",
  },
  linkBold: {
    color: "#C58BB1",
    fontWeight: "bold",
  },
});
