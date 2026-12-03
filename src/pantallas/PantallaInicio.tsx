// src/pantallas/PantallaInicio.tsx
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList, Usuario } from "../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Inicio"> & {
  usuario: Usuario;
  cerrarSesion: () => void;
};

export default function PantallaInicio({
  navigation,
  usuario,
  cerrarSesion,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hola, {usuario.nombre}</Text>

      <View style={styles.box}>
        <Text style={styles.text}>
          <Text style={styles.bold}>Correo: </Text>
          {usuario.correo}
        </Text>
        <Text style={styles.text}>
          <Text style={styles.bold}>Rol: </Text>
          {usuario.rol}
        </Text>
      </View>

      {usuario.rol === "Administrador" && (
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate("Usuarios")}
        >
          <Text style={styles.buttonText}>Gestión de usuarios</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.link} onPress={cerrarSesion}>
        <Text style={styles.linkText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#FAF7FC",
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#75558F",
    textAlign: "center",
    marginBottom: 24,
  },

  box: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },

  text: {
    fontSize: 15,
    color: "#29232F",
    marginVertical: 4,
  },

  bold: {
    fontWeight: "700",
    color: "#75558F",
  },

  button: {
    backgroundColor: "#8B69A9",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 15,
  },

  link: {
    marginTop: 20,
    alignItems: "center",
  },

  linkText: {
    color: "#C58BB1",
    fontSize: 14,
    fontWeight: "600",
  },
});