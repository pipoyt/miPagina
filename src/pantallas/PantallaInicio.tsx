
// src/pantallas/PantallaInicio.tsx
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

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
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Inicio</Text>
          <Text style={styles.subtitle}>
            Hola, {usuario.nombre}
          </Text>
        </View>
      </View>

      <View style={styles.profile}>
        <Text style={styles.profileTitle}>Mi perfil</Text>

        <Text style={styles.label}>Nombre</Text>
        <Text style={styles.value}>{usuario.nombre}</Text>

        <Text style={styles.label}>Correo electrónico</Text>
        <Text style={styles.value}>{usuario.correo}</Text>

        <Text style={styles.label}>Rol</Text>
        <Text style={styles.value}>{usuario.rol}</Text>
      </View>

      {usuario.rol === "Administrador" && (
        <View style={styles.administracion}>
          <Text style={styles.sectionTitle}>Administración</Text>

          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => navigation.navigate("Usuarios")}
          >
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>Gestión de usuarios</Text>
              <Text style={styles.menuSubtitle}>
                Consultar, registrar y administrar usuarios
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={cerrarSesion}
      >
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 50,
    backgroundColor: "#FAF7FC",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },

  title: {
    fontSize: 24,
    fontWeight: "600",
    color: "#75558F",
  },

  subtitle: {
    fontSize: 13,
    color: "#888",
    marginTop: 4,
  },

  profile: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5D9ED",
    marginBottom: 25,
  },

  profileTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#75558F",
    marginBottom: 12,
  },

  label: {
    color: "#999",
    fontSize: 13,
    marginTop: 10,
  },

  value: {
    color: "#29232F",
    fontSize: 15,
    marginTop: 3,
  },

  administracion: {
    marginTop: 5,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#44394D",
    marginBottom: 12,
  },

  menuButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5D9ED",
    borderRadius: 8,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
  },

  menuContent: {
    flex: 1,
  },

  menuTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#75558F",
  },

  menuSubtitle: {
    fontSize: 12,
    color: "#888",
    marginTop: 5,
  },

  arrow: {
    fontSize: 25,
    color: "#C58BB1",
    marginLeft: 10,
  },

  logoutButton: {
    backgroundColor: "#8B69A9",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 25,
  },

  logoutText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
});
