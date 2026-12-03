
// src/pantallas/PantallaEditarUsuario.tsx

import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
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

export default function PantallaEditarUsuario({
  navigation,
  route,
}: Props) {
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
      } else if (error) {
        Alert.alert("Error", error.message);
      }

      setLoading(false);
    };

    cargarUsuario();
  }, [route.params.usuarioId]);

  const guardarCambios = async () => {
    if (!usuario) return;

    if (!nombre.trim()) {
      Alert.alert("Aviso", "Escribe el nombre del usuario.");
      return;
    }

    const { data: sesion } = await supabase.auth.getSession();

    if (
      sesion.session?.user.id === usuario.id &&
      (rol !== "Administrador" || estado !== "Activo")
    ) {
      Alert.alert(
        "Acción no permitida",
        "No puedes quitarte tu propio rol de administrador ni desactivar tu cuenta."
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
        "Debe tener al menos 6 caracteres."
      );
      return;
    }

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

    Alert.alert("Listo", "Los cambios se guardaron correctamente.", [
      {
        text: "Aceptar",
        onPress: () => navigation.goBack(),
      },
    ]);
  };

  const enviarResetPassword = async () => {
    if (!usuario) return;

    const { error } = await supabase.auth.resetPasswordForEmail(
      usuario.correo
    );

    if (error) {
      Alert.alert("Error", error.message);
    } else {
      Alert.alert(
        "Correo enviado",
        `Se envió un enlace a ${usuario.correo}.`
      );
    }
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#9270AB" />
        <Text style={styles.loadingText}>Cargando usuario</Text>
      </View>
    );
  }

  if (!usuario) {
    return (
      <View style={styles.loading}>
        <Text style={styles.emptyTitle}>Usuario no encontrado</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>Regresar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* NAVEGACIÓN */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Volver</Text>
        </TouchableOpacity>

        <Text style={styles.topLabel}>CUENTAS / EDICIÓN</Text>
      </View>

      {/* ENCABEZADO */}
      <View style={styles.header}>
        <Text style={styles.headerNumber}>01 — CONFIGURACIÓN</Text>
        <Text style={styles.title}>Editar{"\n"}usuario.</Text>
        <View style={styles.headerLine} />
        <Text style={styles.subtitle}>
          Actualiza los datos de la cuenta y administra sus permisos.
        </Text>
      </View>

      {/* IDENTIFICACIÓN */}
      <View style={styles.identity}>
        <View style={styles.initial}>
          <Text style={styles.initialText}>
            {nombre.charAt(0).toUpperCase() || "U"}
          </Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.identityName}>{usuario.nombre}</Text>
          <Text style={styles.identityEmail}>{usuario.correo}</Text>
        </View>

        <Text style={styles.identityTag}>EDITANDO</Text>
      </View>

      {/* DATOS PERSONALES */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionNumber}>01</Text>
          <Text style={styles.sectionTitle}>Datos personales</Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>NOMBRE COMPLETO</Text>
          <TextInput
            style={styles.input}
            value={nombre}
            onChangeText={setNombre}
            placeholder="Nombre del usuario"
            placeholderTextColor="#B5ABB9"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>CORREO ELECTRÓNICO</Text>
          <TextInput
            style={styles.input}
            value={correo}
            onChangeText={setCorreo}
            placeholder="correo@ejemplo.com"
            placeholderTextColor="#B5ABB9"
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>
      </View>

      {/* CONTRASEÑA */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionNumber}>02</Text>
          <Text style={styles.sectionTitle}>Seguridad</Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>NUEVA CONTRASEÑA</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Dejar vacío para conservarla"
            placeholderTextColor="#B5ABB9"
            secureTextEntry
            autoCapitalize="none"
          />
          <Text style={styles.helper}>
            La contraseña debe contener al menos 6 caracteres.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.resetButton}
          onPress={enviarResetPassword}
        >
          <View style={styles.resetIcon}>
            <Text style={styles.resetIconText}>↗</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.resetTitle}>Restablecer contraseña</Text>
            <Text style={styles.resetDescription}>
              Enviar un enlace al correo registrado.
            </Text>
          </View>

          <Text style={styles.resetArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* PERMISOS */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionNumber}>03</Text>
          <Text style={styles.sectionTitle}>Permisos y acceso</Text>
        </View>

        <Text style={styles.label}>ROL ASIGNADO</Text>

        <View style={styles.choiceList}>
          {(["Usuario", "Administrador"] as RolUsuario[]).map(
            (opcion) => (
              <TouchableOpacity
                key={opcion}
                style={styles.choice}
                onPress={() => setRol(opcion)}
              >
                <View style={styles.choiceLeft}>
                  <View
                    style={[
                      styles.radio,
                      rol === opcion && styles.radioSelected,
                    ]}
                  >
                    {rol === opcion && (
                      <View style={styles.radioInner} />
                    )}
                  </View>

                  <Text
                    style={[
                      styles.choiceText,
                      rol === opcion && styles.choiceTextSelected,
                    ]}
                  >
                    {opcion}
                  </Text>
                </View>

                <Text style={styles.choiceDescription}>
                  {opcion === "Usuario"
                    ? "Acceso estándar"
                    : "Control administrativo"}
                </Text>
              </TouchableOpacity>
            )
          )}
        </View>

        <Text style={[styles.label, { marginTop: 24 }]}>
          ESTADO DE LA CUENTA
        </Text>

        <View style={styles.stateContainer}>
          {(["Activo", "Inactivo"] as EstadoUsuario[]).map(
            (opcion) => (
              <TouchableOpacity
                key={opcion}
                style={[
                  styles.stateButton,
                  estado === opcion && styles.stateSelected,
                ]}
                onPress={() => setEstado(opcion)}
              >
                <View
                  style={[
                    styles.stateDot,
                    opcion === "Activo"
                      ? styles.activeDot
                      : styles.inactiveDot,
                  ]}
                />

                <Text
                  style={[
                    styles.stateText,
                    estado === opcion && styles.stateTextSelected,
                  ]}
                >
                  {opcion}
                </Text>
              </TouchableOpacity>
            )
          )}
        </View>
      </View>

      {/* BOTONES */}
      <View style={styles.footerActions}>
        <TouchableOpacity
          style={styles.saveButton}
          onPress={guardarCambios}
        >
          <Text style={styles.saveText}>Guardar modificaciones</Text>
          <Text style={styles.saveArrow}>↗</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelText}>Descartar cambios</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footerText}>
        PANEL DE ADMINISTRACIÓN · GESTIÓN DE USUARIOS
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
    marginTop: 12,
    fontSize: 12,
  },

  emptyTitle: {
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
    marginBottom: 35,
  },

  backButton: {
    color: "#9270AB",
    fontSize: 13,
    fontWeight: "600",
  },

  topLabel: {
    color: "#B5A9BB",
    fontSize: 9,
    letterSpacing: 1.4,
    fontWeight: "700",
  },

  header: {
    marginBottom: 27,
  },

  headerNumber: {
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

  headerLine: {
    width: 43,
    height: 3,
    backgroundColor: "#D7B8E5",
    marginTop: 18,
    marginBottom: 12,
  },

  subtitle: {
    color: "#A69BAA",
    fontSize: 12,
    lineHeight: 19,
    maxWidth: 270,
  },

  identity: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#EEE9F0",
    marginBottom: 29,
  },

  initial: {
    width: 39,
    height: 39,
    backgroundColor: "#EDE3F2",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  initialText: {
    color: "#88639F",
    fontSize: 17,
    fontWeight: "700",
  },

  identityName: {
    color: "#493653",
    fontSize: 13,
    fontWeight: "700",
  },

  identityEmail: {
    color: "#A79BAE",
    fontSize: 10,
    marginTop: 4,
  },

  identityTag: {
    color: "#B18DC3",
    fontSize: 8,
    letterSpacing: 1,
    fontWeight: "700",
  },

  section: {
    marginBottom: 31,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 21,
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

  field: {
    marginBottom: 18,
  },

  label: {
    color: "#A18DAA",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.3,
    marginBottom: 8,
  },

  input: {
    paddingVertical: 11,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: "#DED5E3",
    color: "#493653",
    fontSize: 13,
  },

  helper: {
    color: "#B1A7B6",
    fontSize: 10,
    marginTop: 8,
  },

  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#EEE9F0",
    marginTop: 2,
  },

  resetIcon: {
    width: 32,
    height: 32,
    backgroundColor: "#F1EAF5",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  resetIconText: {
    color: "#9270AB",
    fontSize: 17,
  },

  resetTitle: {
    color: "#654D72",
    fontSize: 12,
    fontWeight: "700",
  },

  resetDescription: {
    color: "#ADA3B2",
    fontSize: 10,
    marginTop: 4,
  },

  resetArrow: {
    color: "#B18DC3",
    fontSize: 23,
    marginLeft: 8,
  },

  choiceList: {
    borderTopWidth: 1,
    borderColor: "#EEE9F0",
  },

  choice: {
    minHeight: 57,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderColor: "#EEE9F0",
  },

  choiceLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  radio: {
    width: 17,
    height: 17,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: "#CFC3D5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 11,
  },

  radioSelected: {
    borderColor: "#9270AB",
  },

  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: "#9270AB",
  },

  choiceText: {
    color: "#94889B",
    fontSize: 12,
  },

  choiceTextSelected: {
    color: "#60466E",
    fontWeight: "700",
  },

  choiceDescription: {
    color: "#B5AAB9",
    fontSize: 9,
  },

  stateContainer: {
    flexDirection: "row",
    gap: 10,
  },

  stateButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: "#E9E1EC",
    borderRadius: 9,
    backgroundColor: "transparent",
    gap: 7,
  },

  stateSelected: {
    backgroundColor: "#F0EAF4",
    borderColor: "#D9C5E3",
  },

  stateDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
  },

  activeDot: {
    backgroundColor: "#86B99A",
  },

  inactiveDot: {
    backgroundColor: "#D99AAE",
  },

  stateText: {
    color: "#A49AAA",
    fontSize: 11,
    fontWeight: "600",
  },

  stateTextSelected: {
    color: "#725681",
  },

  footerActions: {
    marginTop: 5,
  },

  saveButton: {
    backgroundColor: "#826494",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 10,
  },

  saveText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  saveArrow: {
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

  footerText: {
    textAlign: "center",
    color: "#C2B8C8",
    fontSize: 8,
    letterSpacing: 1,
    marginTop: 14,
  },
});
