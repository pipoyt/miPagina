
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

  const activos = usuarios.filter((u) => u.estado === "Activo").length;
  const inactivos = usuarios.filter((u) => u.estado === "Inactivo").length;

  const usuariosFiltrados = usuarios.filter((u) => {
    const coincideBusqueda =
      u.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      u.correo.toLowerCase().includes(busqueda.toLowerCase());

    const coincideFiltro = filtro === "Todos" || u.estado === filtro;

    return coincideBusqueda && coincideFiltro;
  });

  const eliminarUsuario = async (id: string) => {
    if (id === usuarioActivo.id) {
      Alert.alert(
        "Acción no permitida",
        "No puedes eliminar tu propia cuenta.",
      );
      return;
    }

    Alert.alert("Eliminar usuario", "¿Deseas eliminar este usuario?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          const { error } = await supabase.rpc("eliminar_usuario", {
            user_id: id,
          });

          if (error) {
            Alert.alert("Error", error.message);
          } else {
            cargarUsuarios();
          }
        },
      },
    ]);
  };

  const cambiarEstado = async (usuario: Usuario) => {
    if (usuario.id === usuarioActivo.id) {
      Alert.alert(
        "Acción no permitida",
        "No puedes desactivar tu propia cuenta.",
      );
      return;
    }

    const nuevoEstado =
      usuario.estado === "Activo" ? "Inactivo" : "Activo";

    const { error } = await supabase
      .from("usuarios")
      .update({ estado: nuevoEstado })
      .eq("id", usuario.id);

    if (error) {
      Alert.alert("Error", error.message);
    } else {
      cargarUsuarios();
    }
  };

  const renderUsuario = ({ item }: { item: Usuario }) => (
    <View style={styles.userCard}>
      <View style={styles.userHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {item.nombre.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.nombre}</Text>
          <Text style={styles.userEmail}>{item.correo}</Text>
        </View>
      </View>

      <View style={styles.userDetails}>
        <Text style={styles.roleText}>Rol: {item.rol}</Text>

        <Text
          style={[
            styles.statusText,
            item.estado === "Activo"
              ? styles.activeText
              : styles.inactiveText,
          ]}
        >
          {item.estado}
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate("DetalleUsuario", {
              usuarioId: item.id,
            })
          }
        >
          <Text style={styles.actionText}>Ver</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            navigation.navigate("EditarUsuario", {
              usuarioId: item.id,
            })
          }
        >
          <Text style={styles.editText}>Editar</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => cambiarEstado(item)}>
          <Text style={styles.statusAction}>
            {item.estado === "Activo" ? "Desactivar" : "Activar"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => eliminarUsuario(item.id)}>
          <Text style={styles.deleteText}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>‹ Volver</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Usuarios</Text>
        <Text style={styles.subtitle}>
          Administra las cuentas registradas.
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{usuarios.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>

        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: "#8B69A9" }]}>
            {activos}
          </Text>
          <Text style={styles.statLabel}>Activos</Text>
        </View>

        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: "#C58BB1" }]}>
            {inactivos}
          </Text>
          <Text style={styles.statLabel}>Inactivos</Text>
        </View>
      </View>

      <TextInput
        style={styles.searchInput}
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
              styles.filterButton,
              filtro === opcion && styles.selectedFilter,
            ]}
            onPress={() => setFiltro(opcion)}
          >
            <Text
              style={[
                styles.filterText,
                filtro === opcion && styles.selectedFilterText,
              ]}
            >
              {opcion}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Lista de usuarios</Text>
        <Text style={styles.counter}>
          {usuariosFiltrados.length} resultados
        </Text>
      </View>

      <FlatList
        data={usuariosFiltrados}
        keyExtractor={(item) => item.id}
        renderItem={renderUsuario}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {loading ? "Cargando usuarios..." : "No se encontraron usuarios."}
          </Text>
        }
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate("AgregarUsuario")}
      >
        <Text style={styles.addButtonText}>+ Agregar usuario</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF7FC",
    paddingHorizontal: 20,
    paddingTop: 45,
  },
  header: {
    marginBottom: 20,
  },
  backButton: {
    color: "#8B69A9",
    fontSize: 14,
    marginBottom: 15,
  },
  title: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#29232F",
  },
  subtitle: {
    color: "#99909F",
    fontSize: 13,
    marginTop: 5,
  },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#EEE7F1",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#29232F",
  },
  statLabel: {
    fontSize: 11,
    color: "#99909F",
    marginTop: 4,
  },
  searchInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EDE3F5",
    borderRadius: 10,
    padding: 13,
    fontSize: 13,
    color: "#29232F",
    marginBottom: 13,
  },
  filters: {
    flexDirection: "row",
    gap: 9,
    marginBottom: 19,
  },
  filterButton: {
    backgroundColor: "#EEE7F1",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  selectedFilter: {
    backgroundColor: "#8B69A9",
  },
  filterText: {
    color: "#817587",
    fontSize: 12,
  },
  selectedFilterText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#29232F",
  },
  counter: {
    color: "#99909F",
    fontSize: 11,
  },
  listContent: {
    paddingBottom: 15,
    flexGrow: 1,
  },
  userCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: "#EEE7F1",
  },
  userHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#EDE3F5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 11,
  },
  avatarText: {
    color: "#8B69A9",
    fontSize: 17,
    fontWeight: "bold",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#29232F",
  },
  userEmail: {
    fontSize: 11,
    color: "#99909F",
    marginTop: 4,
  },
  userDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 13,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F1EDF3",
  },
  roleText: {
    fontSize: 11,
    color: "#99909F",
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },
  activeText: {
    color: "#8B69A9",
  },
  inactiveText: {
    color: "#C58BB1",
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 17,
    marginTop: 13,
  },
  actionText: {
    color: "#8B69A9",
    fontSize: 12,
    fontWeight: "600",
  },
  editText: {
    color: "#C58BB1",
    fontSize: 12,
    fontWeight: "600",
  },
  statusAction: {
    color: "#8B69A9",
    fontSize: 12,
    fontWeight: "600",
  },
  deleteText: {
    color: "#D17D9F",
    fontSize: 12,
    fontWeight: "600",
  },
  emptyText: {
    textAlign: "center",
    color: "#99909F",
    marginTop: 30,
    fontSize: 13,
  },
  addButton: {
    backgroundColor: "#8B69A9",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 20,
    marginTop: 8,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});
