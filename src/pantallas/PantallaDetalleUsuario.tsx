
// src/pantallas/PantallaDetalleUsuario.tsx
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../sql/supabaseClient";
import { RootStackParamList, Usuario } from "../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "DetalleUsuario">;

export default function PantallaDetalleUsuario({ navigation, route }: Props) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarUsuario = async () => {
      const { data, error } = await supabase
        .from("usuarios")
        .select("*")
        .eq("id", route.params.usuarioId)
        .single();

      if (!error && data) {
        setUsuario(data as Usuario);
      }
      setLoading(false);
    };

    cargarUsuario();
  }, [route.params.usuarioId]);

  if (loading) return null; // o un ActivityIndicator

  if (!usuario) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Usuario no encontrado</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>‹ Volver</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Detalles del usuario</Text>
      <Text style={styles.subtitle}>Información completa de la cuenta</Text>

      <View style={styles.profile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {usuario.nombre.charAt(0).toUpperCase()}
          </Text>
        </View>

        <Text style={styles.name}>{usuario.nombre}</Text>
        <Text style={styles.email}>{usuario.correo}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Información personal</Text>

        <Text style={styles.label}>ID de usuario</Text>
        <Text style={styles.value}>{usuario.id}</Text>

        <Text style={styles.label}>Nombre completo</Text>
        <Text style={styles.value}>{usuario.nombre}</Text>

        <Text style={styles.label}>Correo electrónico</Text>
        <Text style={styles.value}>{usuario.correo}</Text>

        <Text style={styles.label}>Rol asignado</Text>
        <Text style={styles.value}>{usuario.rol}</Text>

        <Text style={styles.label}>Estado de la cuenta</Text>
        <Text
          style={[
            styles.value,
            {
              color: usuario.estado === "Activo" ? "#16834F" : "#DC5555",
            },
          ]}
        >
          ● {usuario.estado}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.editButton}
        onPress={() =>
          navigation.navigate("EditarUsuario", {
            usuarioId: usuario.id,
          })
        }
      >
        <Text style={styles.editText}>Editar usuario</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF7FC",
    padding: 22,
    paddingTop: 45,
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
  profile: {
    backgroundColor: "#FFFFFF",
    padding: 22,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5D9ED",
    alignItems: "center",
    marginBottom: 18,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#EDE3F5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#8B69A9",
  },
  name: {
    fontSize: 20,
    fontWeight: "600",
    color: "#29232F",
  },
  email: {
    fontSize: 13,
    color: "#888",
    marginTop: 5,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5D9ED",
  },
  sectionTitle: {
    color: "#75558F",
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 12,
  },
  label: {
    color: "#999",
    fontSize: 12,
    marginTop: 15,
  },
  value: {
    color: "#29232F",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 5,
  },
  editButton: {
    backgroundColor: "#8B69A9",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 22,
    marginBottom: 30,
  },
  editText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
