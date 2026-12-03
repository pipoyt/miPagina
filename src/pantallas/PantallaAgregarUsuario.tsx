
// src/pantallas/PantallaAgregarUsuario.tsx

import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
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
        "La contraseña debe tener al menos 6 caracteres."
      );
      return;
    }

    setLoading(true);

    try {
      // Crear la cuenta con un cliente temporal para conservar
      // la sesión del administrador.
      const clienteTemp = crearClienteTemporal();

      const { data, error } = await clienteTemp.auth.signUp({
        email: correoLimpio,
        password: password,
        options: {
          data: { nombre: nombre.trim() },
        },
      });

      if (error) {
        Alert.alert("Error", error.message);
        return;
      }

      if (!data.user) {
        Alert.alert("Error", "No se pudo crear el usuario.");
        return;
      }

      if (data.user.identities?.length === 0) {
        Alert.alert(
          "Correo registrado",
          "Ya existe una cuenta con ese correo."
        );
        return;
      }

      // Asignar el rol de administrador si fue seleccionado.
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
            }`
          );
          return;
        }
      }

      Alert.alert(
        "Usuario registrado",
        "El usuario se agregó correctamente.",
        [
          {
            text: "Aceptar",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* BARRA SUPERIOR */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Regresar</Text>
        </TouchableOpacity>

        <Text style={styles.topLabel}>DIRECTORIO / NUEVO</Text>
      </View>

      {/* ENCABEZADO */}
      <View style={styles.header}>
        <View style={styles.stepContainer}>
          <View style={styles.stepLineActive} />
          <View style={styles.stepLine} />
          <Text style={styles.stepText}>NUEVO REGISTRO</Text>
        </View>

        <Text style={styles.title}>Crear una{"\n"}cuenta.</Text>

        <Text style={styles.subtitle}>
          Ingresa los datos necesarios para incorporar un nuevo usuario al sistema.
        </Text>
      </View>

      {/* FORMULARIO */}
      <View style={styles.formHeader}>
        <Text style={styles.formTitle}>Información de registro</Text>
        <Text style={styles.required}>* CAMPOS OBLIGATORIOS</Text>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>01 / NOMBRE COMPLETO</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. Juan Pérez"
          placeholderTextColor="#B5ABB9"
          value={nombre}
          onChangeText={setNombre}
          autoCapitalize="words"
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>02 / CORREO ELECTRÓNICO</Text>
        <TextInput
          style={styles.input}
          placeholder="correo@ejemplo.com"
          placeholderTextColor="#B5ABB9"
          keyboardType="email-address"
          autoCapitalize="none"
          value={correo}
          onChangeText={setCorreo}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>03 / CONTRASEÑA</Text>
        <TextInput
          style={styles.input}
          placeholder="Mínimo 6 caracteres"
          placeholderTextColor="#B5ABB9"
          secureTextEntry
          autoCapitalize="none"
          value={password}
          onChangeText={setPassword}
        />
        <Text style={styles.helper}>
          La contraseña debe contener al menos 6 caracteres.
        </Text>
      </View>

      {/* ASIGNACIÓN DE ROL */}
      <View style={styles.roleSection}>
        <View style={styles.sectionHeading}>
          <Text style={styles.sectionNumber}>04</Text>
          <Text style={styles.sectionTitle}>Asignación de permisos</Text>
        </View>

        <Text style={styles.label}>TIPO DE CUENTA</Text>

        {(["Usuario", "Administrador"] as RolUsuario[]).map(
          (opcion, index) => (
            <TouchableOpacity
              key={opcion}
              style={[
                styles.roleOption,
                rol === opcion && styles.roleOptionSelected,
              ]}
              onPress={() => setRol(opcion)}
            >
              <View style={styles.roleLeft}>
                <View
                  style={[
                    styles.radio,
                    rol === opcion && styles.radioSelected,
                  ]}
                >
                  {rol === opcion && <View style={styles.radioInner} />}
                </View>

                <View>
                  <Text
                    style={[
                      styles.roleName,
                      rol === opcion && styles.roleNameSelected,
                    ]}
                  >
                    {opcion}
                  </Text>

                  <Text style={styles.roleDescription}>
                    {index === 0
                      ? "Acceso estándar al sistema"
                      : "Acceso y gestión administrativa"}
                  </Text>
                </View>
              </View>

              <Text style={styles.roleArrow}>
                {rol === opcion ? "✓" : "○"}
              </Text>
            </TouchableOpacity>
          )
        )}
      </View>

      {/* ESTADO INICIAL */}
      <View style={styles.initialStatus}>
        <View>
          <Text style={styles.statusTitle}>Estado inicial</Text>
          <Text style={styles.statusDescription}>
            La cuenta se creará como activa.
          </Text>
        </View>

        <View style={styles.activeBadge}>
          <View style={styles.activeDot} />
          <Text style={styles.activeText}>Activo</Text>
        </View>
      </View>

      {/* ACCIONES */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.createButton,
            loading && styles.createButtonDisabled,
          ]}
          onPress={registrarUsuario}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.createText}>Crear usuario</Text>
              <Text style={styles.createArrow}>↗</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
          disabled={loading}
        >
          <Text style={styles.cancelText}>Cancelar registro</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>
        PANEL DE ADMINISTRACIÓN · ALTA DE USUARIOS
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

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 39,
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

  header: {
    marginBottom: 32,
  },

  stepContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },

  stepLineActive: {
    width: 24,
    height: 3,
    backgroundColor: "#9270AB",
    marginRight: 5,
  },

  stepLine: {
    width: 13,
    height: 3,
    backgroundColor: "#E7DDEA",
    marginRight: 10,
  },

  stepText: {
    color: "#B18DC3",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.3,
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

  formHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    paddingBottom: 13,
    borderBottomWidth: 1,
    borderColor: "#EEE9F0",
  },

  formTitle: {
    color: "#493653",
    fontSize: 14,
    fontWeight: "700",
  },

  required: {
    color: "#B9AABD",
    fontSize: 8,
    letterSpacing: 0.7,
    fontWeight: "700",
  },

  field: {
    marginTop: 22,
  },

  label: {
    color: "#A18DAA",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 9,
  },

  input: {
    paddingVertical: 12,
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

  roleSection: {
    marginTop: 34,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 19,
  },

  sectionNumber: {
    color: "#C39BD5",
    fontSize: 11,
    fontWeight: "700",
    marginRight: 12,
  },

  sectionTitle: {
    color: "#493653",
    fontSize: 15,
    fontWeight: "700",
  },

  roleOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderColor: "#EEE9F0",
  },

  roleOptionSelected: {
    backgroundColor: "#F5F0F7",
    paddingHorizontal: 11,
    borderRadius: 9,
    borderBottomWidth: 0,
    marginVertical: 3,
  },

  roleLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  radio: {
    width: 17,
    height: 17,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#CFC3D5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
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

  roleName: {
    color: "#94889B",
    fontSize: 12,
    fontWeight: "600",
  },

  roleNameSelected: {
    color: "#654B73",
  },

  roleDescription: {
    color: "#B1A7B6",
    fontSize: 10,
    marginTop: 4,
  },

  roleArrow: {
    color: "#9270AB",
    fontSize: 15,
    fontWeight: "700",
  },

  initialStatus: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 18,
    marginTop: 24,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#EEE9F0",
  },

  statusTitle: {
    color: "#493653",
    fontSize: 12,
    fontWeight: "700",
  },

  statusDescription: {
    color: "#A69BAA",
    fontSize: 10,
    marginTop: 5,
  },

  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EDF5EF",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 7,
    gap: 6,
  },

  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: "#80B99A",
  },

  activeText: {
    color: "#629D7D",
    fontSize: 10,
    fontWeight: "700",
  },

  actions: {
    marginTop: 30,
  },

  createButton: {
    backgroundColor: "#826494",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 10,
  },

  createButtonDisabled: {
    opacity: 0.7,
  },

  createText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  createArrow: {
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
    marginTop: 15,
  },
});
