
// src/pantallas/PantallaDetalleUsuario.tsx

import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../sql/supabaseClient";
import { RootStackParamList, Usuario } from "../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "DetalleUsuario">;

export default function PantallaDetalleUsuario({
  navigation,
  route,
}: Props) {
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

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#9270AB" />
        <Text style={styles.loadingText}>Consultando información...</Text>
      </View>
    );
  }

  if (!usuario) {
    return (
      <View style={styles.loading}>
        <Text style={styles.notFound}>Usuario no encontrado</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>← Regresar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const inicial = usuario.nombre.charAt(0).toUpperCase();
  const activo = usuario.estado === "Activo";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* NAVEGACIÓN */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Regresar</Text>
        </TouchableOpacity>

        <Text style={styles.topLabel}>DIRECTORIO / PERFIL</Text>
      </View>

      {/* ENCABEZADO */}
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>INFORMACIÓN DE CUENTA</Text>
        <Text style={styles.title}>Perfil del{"\n"}usuario.</Text>
        <Text style={styles.subtitle}>
          Consulta los datos generales y los permisos asignados a esta cuenta.
        </Text>
      </View>

      {/* PERFIL */}
      <View style={styles.profile}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>{inicial}</Text>
        </View>

        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{usuario.nombre}</Text>
          <Text style={styles.profileEmail}>{usuario.correo}</Text>
        </View>
      </View>

      {/* ESTADO */}
      <View style={styles.statusSection}>
        <View>
          <Text style={styles.smallLabel}>ESTADO ACTUAL</Text>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: activo ? "#80B99A" : "#D994A8" },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                { color: activo ? "#629D7D" : "#C47D96" },
              ]}
            >
              {usuario.estado}
            </Text>
          </View>
        </View>

        <View style={styles.roleBadge}>
          <Text style={styles.roleBadgeText}>{usuario.rol}</Text>
        </View>
      </View>

      {/* DATOS */}
      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <Text style={styles.sectionNumber}>01</Text>
          <Text style={styles.sectionTitle}>Datos de la cuenta</Text>
        </View>

        <View style={styles.dataRow}>
          <Text style={styles.dataLabel}>Nombre completo</Text>
          <Text style={styles.dataValue}>{usuario.nombre}</Text>
        </View>

        <View style={styles.dataRow}>
          <Text style={styles.dataLabel}>Correo electrónico</Text>
          <Text style={styles.dataValue}>{usuario.correo}</Text>
        </View>

        <View style={styles.dataRow}>
          <Text style={styles.dataLabel}>Rol asignado</Text>
          <Text style={styles.dataValue}>{usuario.rol}</Text>
        </View>

        <View style={[styles.dataRow, styles.lastDataRow]}>
          <Text style={styles.dataLabel}>Estado de cuenta</Text>
          <Text
            style={[
              styles.dataValue,
              { color: activo ? "#629D7D" : "#C47D96" },
            ]}
          >
            {usuario.estado}
          </Text>
        </View>
      </View>

      {/* IDENTIFICADOR */}
      <View style={styles.idSection}>
        <Text style={styles.idLabel}>IDENTIFICADOR DE USUARIO</Text>
        <Text style={styles.idValue}>{usuario.id}</Text>
      </View>

      {/* ACCIONES */}
      <View style={styles.actions}>
        <Text style={styles.actionTitle}>Administrar cuenta</Text>
        <Text style={styles.actionDescription}>
          Puedes modificar los datos y permisos de este usuario.
        </Text>

        <TouchableOpacity
          style={styles.editButton}
          onPress={() =>
            navigation.navigate("EditarUsuario", {
              usuarioId: usuario.id,
            })
          }
        >
          <Text style={styles.editText}>Modificar usuario</Text>
          <Text style={styles.editArrow}>↗</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelText}>Volver al directorio</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>
        PANEL DE ADMINISTRACIÓN · DETALLE DE USUARIO
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FBFAFC",
  },

  content: {
    paddingHorizontal: 25,
    paddingTop: 55,
    paddingBottom: 40,
  },

  loading: {
    flex: 1,
    backgroundColor: "#FBFAFC",
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    color: "#9270AB",
    fontSize: 12,
    marginTop: 12,
  },

  notFound: {
    color: "#493653",
    fontSize: 19,
    fontWeight: "700",
    marginBottom: 15,
  },

  backLink: {
    color: "#9270AB",
    fontSize: 13,
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 38,
  },

  back: {
    color: "#9270AB",
    fontSize: 13,
    fontWeight: "600",
  },

  topLabel: {
    color: "#B5A9BB",
    fontSize: 9,
    letterSpacing: 1.2,
    fontWeight: "700",
  },

  heading: {
    marginBottom: 28,
  },

  eyebrow: {
    color: "#B18DC3",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 12,
  },

  title: {
    color: "#382B42",
    fontSize: 39,
    fontWeight: "800",
    lineHeight: 43,
    letterSpacing: -1.5,
  },

  subtitle: {
    color: "#A69BAA",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 13,
    maxWidth: 290,
  },

  profile: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#EEE9F0",
  },

  avatarContainer: {
    width: 57,
    height: 57,
    borderRadius: 18,
    backgroundColor: "#EDE3F2",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },

  avatarText: {
    color: "#88639F",
    fontSize: 25,
    fontWeight: "800",
  },

  profileInfo: {
    flex: 1,
  },

  profileName: {
    color: "#493653",
    fontSize: 15,
    fontWeight: "700",
  },

  profileEmail: {
    color: "#A79BAE",
    fontSize: 11,
    marginTop: 5,
  },

  statusSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 21,
    borderBottomWidth: 1,
    borderColor: "#EEE9F0",
  },

  smallLabel: {
    color: "#A18DAA",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.2,
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 7,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
  },

  statusText: {
    fontSize: 13,
    fontWeight: "700",
  },

  roleBadge: {
    backgroundColor: "#F0EAF5",
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 8,
  },

  roleBadgeText: {
    color: "#87699C",
    fontSize: 10,
    fontWeight: "700",
  },

  section: {
    marginTop: 30,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 17,
  },

  sectionNumber: {
    color: "#C39BD5",
    fontSize: 11,
    fontWeight: "700",
    marginRight: 12,
  },

  sectionTitle: {
    color: "#493653",
    fontSize: 16,
    fontWeight: "700",
  },

  dataRow: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: "#EEE9F0",
  },

  lastDataRow: {
    borderBottomWidth: 0,
  },

  dataLabel: {
    color: "#A69BAA",
    fontSize: 10,
    marginBottom: 7,
  },

  dataValue: {
    color: "#493653",
    fontSize: 13,
    fontWeight: "600",
  },

  idSection: {
    backgroundColor: "#F1EDF3",
    padding: 16,
    borderRadius: 10,
    marginTop: 12,
  },

  idLabel: {
    color: "#A18DAA",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 9,
  },

  idValue: {
    color: "#71577E",
    fontSize: 10,
    lineHeight: 17,
  },

  actions: {
    marginTop: 35,
  },

  actionTitle: {
    color: "#493653",
    fontSize: 16,
    fontWeight: "700",
  },

  actionDescription: {
    color: "#A69BAA",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 6,
    marginBottom: 17,
  },

  editButton: {
    backgroundColor: "#826494",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 10,
  },

  editText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  editArrow: {
    color: "#EBDDF2",
    fontSize: 17,
  },

  cancelButton: {
    alignItems: "center",
    paddingVertical: 17,
  },

  cancelText: {
    color: "#B17F9E",
    fontSize: 11,
    fontWeight: "600",
  },

  footer: {
    textAlign: "center",
    color: "#C2B8C8",
    fontSize: 8,
    letterSpacing: 1,
    marginTop: 17,
  },
});
