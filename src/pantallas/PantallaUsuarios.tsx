
// src/pantallas/PantallaUsuarios.tsx
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../sql/supabaseClient";
import { RootStackParamList, Usuario } from "../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Usuarios"> & {
  usuarioActivo: Usuario;
};

export default function PantallaUsuarios({ navigation, usuarioActivo }: Props) {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("Todos");
  const [loading, setLoading] = useState(true);

  const cargarUsuarios = useCallback(async () => {
    const { data, error } = await supabase
      .from("usuarios")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      Alert.alert("Error", error.message);
    } else {
      setUsuarios(data as Usuario[]);
    }

    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarUsuarios();
    }, [cargarUsuarios]),
  );

  const usuariosFiltrados = usuarios.filter((u) => {
    const texto = busqueda.toLowerCase();

    return (
      (u.nombre.toLowerCase().includes(texto) ||
        u.correo.toLowerCase().includes(texto)) &&
      (filtro === "Todos" || u.estado === filtro)
    );
  });

  const cambiarEstado = async (usuario: Usuario) => {
    if (usuario.id === usuarioActivo.id) {
      Alert.alert("Aviso", "No puedes desactivar tu propia cuenta.");
      return;
    }

    const nuevoEstado =
      usuario.estado === "Activo" ? "Inactivo" : "Activo";

    const { error } = await supabase
      .from("usuarios")
      .update({ estado: nuevoEstado })
      .eq("id", usuario.id);

    if (error) Alert.alert("Error", error.message);
    else cargarUsuarios();
  };

  const eliminarUsuario = (id: string) => {
    if (id === usuarioActivo.id) {
      Alert.alert("Aviso", "No puedes eliminar tu propia cuenta.");
      return;
    }

    Alert.alert("Eliminar", "¿Deseas eliminar este usuario?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          const { error } = await supabase.rpc("eliminar_usuario", {
            user_id: id,
          });

          if (error) Alert.alert("Error", error.message);
          else cargarUsuarios();
        },
      },
    ]);
  };

  const renderUsuario = ({ item }: { item: Usuario }) => (
    <View style={styles.card}>
      <View style={styles.userInfo}>
        <Text style={styles.name}>{item.nombre}</Text>
        <Text style={styles.email}>{item.correo}</Text>

        <View style={styles.details}>
          <Text style={styles.role}>{item.rol}</Text>
          <Text
            style={[
              styles.status,
              { color: item.estado === "Activo" ? "#6B9D7A" : "#C47D9C" },
            ]}
          >
            ● {item.estado}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate("DetalleUsuario", { usuarioId: item.id })
          }
        >
          <Text style={styles.action}>Ver</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            navigation.navigate("EditarUsuario", { usuarioId: item.id })
          }
        >
          <Text style={styles.action}>Editar</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => cambiarEstado(item)}>
          <Text style={styles.action}>
            {item.estado === "Activo" ? "Desactivar" : "Activar"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => eliminarUsuario(item.id)}>
          <Text style={styles.delete}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← Regresar</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Gestión de usuarios</Text>
      <Text style={styles.subtitle}>
        Consulta y administra las cuentas registradas.
      </Text>

      <TextInput
        style={styles.search}
        placeholder="Buscar usuario..."
        placeholderTextColor="#A99EAE"
        value={busqueda}
        onChangeText={setBusqueda}
      />

      <View style={styles.filters}>
        {["Todos", "Activo", "Inactivo"].map((opcion) => (
          <TouchableOpacity
            key={opcion}
            style={[
              styles.filter,
              filtro === opcion && styles.filterSelected,
            ]}
            onPress={() => setFiltro(opcion)}
          >
            <Text
              style={[
                styles.filterText,
                filtro === opcion && styles.filterTextSelected,
              ]}
            >
              {opcion}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={usuariosFiltrados}
        keyExtractor={(item) => item.id}
        renderItem={renderUsuario}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={cargarUsuarios}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {loading ? "Cargando..." : "No se encontraron usuarios."}
          </Text>
        }
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate("AgregarUsuario")}
      >
        <Text style={styles.addText}>+ Agregar usuario</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F3FA",
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  back: {
    color: "#9675AD",
    fontSize: 14,
    marginBottom: 22,
  },
  title: {
    fontSize: 23,
    fontWeight: "700",
    color: "#493653",
  },
  subtitle: {
    fontSize: 12,
    color: "#998DA0",
    marginTop: 5,
    marginBottom: 20,
  },
  search: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 13,
    fontSize: 13,
    color: "#493653",
    borderWidth: 1,
    borderColor: "#E9DFEF",
    marginBottom: 15,
  },
  filters: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  filter: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#EDE6F1",
  },
  filterSelected: {
    backgroundColor: "#9675AD",
  },
  filterText: {
    color: "#806D8A",
    fontSize: 12,
  },
  filterTextSelected: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  list: {
    paddingBottom: 15,
    flexGrow: 1,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
    borderLeftWidth: 4,
    borderLeftColor: "#C5A6D8",
  },
  userInfo: {
    marginBottom: 12,
  },
  name: {
    color: "#493653",
    fontSize: 15,
    fontWeight: "700",
  },
  email: {
    color: "#A49AAA",
    fontSize: 12,
    marginTop: 4,
  },
  details: {
    flexDirection: "row",
    gap: 15,
    marginTop: 9,
  },
  role: {
    color: "#9675AD",
    fontSize: 11,
  },
  status: {
    fontSize: 11,
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: "#F0EAF3",
    paddingTop: 12,
  },
  action: {
    color: "#9675AD",
    fontSize: 12,
    fontWeight: "600",
  },
  delete: {
    color: "#CE829F",
    fontSize: 12,
    fontWeight: "600",
  },
  empty: {
    textAlign: "center",
    color: "#998DA0",
    marginTop: 35,
    fontSize: 13,
  },
  addButton: {
    backgroundColor: "#9675AD",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 15,
  },
  addText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});
