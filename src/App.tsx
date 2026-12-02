// src/App.tsx
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, View } from "react-native";

import PantallaAgregarUsuario from "./pantallas/PantallaAgregarUsuario";
import PantallaEditarUsuario from "./pantallas/PantallaEditarUsuario";
import PantallaInicio from "./pantallas/PantallaInicio";
import PantallaInicioSesion from "./pantallas/PantallaInicioSesion";
import PantallaRegistro from "./pantallas/PantallaRegistro";
import PantallaDetalleUsuario from "./pantallas/PantallaDetalleUsuario";
import PantallaUsuarios from "./pantallas/PantallaUsuarios";

import { supabase } from "./sql/supabaseClient";
import { RootStackParamList, Usuario } from "./types/navigation";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [usuarioActivo, setUsuarioActivo] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);

  // Carga el perfil y valida que la cuenta esté activa.
  // Si no lo está, se cierra la sesión antes de mostrar la app.
  const cargarPerfil = async (userId: string) => {
    const { data, error } = await supabase
      .from("usuarios")
      .select("*")
      .eq("id", userId)
      .single();

    if (error || !data) {
      // PGRST116 = no existe la fila del perfil
      if (error?.code === "PGRST116") {
        await supabase.auth.signOut();
        Alert.alert("Error", "No se encontró el perfil de esta cuenta.");
      } else {
        Alert.alert("Error", error?.message ?? "No se pudo cargar tu perfil.");
      }
      setUsuarioActivo(null);
      return;
    }

    if (data.estado !== "Activo") {
      await supabase.auth.signOut();
      setUsuarioActivo(null);
      Alert.alert(
        "Cuenta desactivada",
        "Tu cuenta se encuentra inactiva. Contacta al administrador.",
      );
      return;
    }

    setUsuarioActivo(data as Usuario);
  };

  useEffect(() => {
    let montado = true;

    // Sesión guardada al abrir la app
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session) await cargarPerfil(session.user.id);
      if (montado) setLoading(false);
    });

    // Cambios posteriores (login / logout).
    // IMPORTANTE: no hacer await de llamadas a supabase directamente dentro
    // de este callback (puede causar un deadlock); por eso el setTimeout.
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_IN" && session) {
          setTimeout(() => {
            cargarPerfil(session.user.id);
          }, 0);
        } else if (event === "SIGNED_OUT") {
          setUsuarioActivo(null);
        }
      },
    );

    return () => {
      montado = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#F4F6FA",
        }}
      >
        <ActivityIndicator size="large" color="#2457A7" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!usuarioActivo ? (
          <>
            <Stack.Screen name="InicioSesion" component={PantallaInicioSesion} />
            <Stack.Screen name="Registro" component={PantallaRegistro} />
          </>
        ) : (
          <>
            <Stack.Screen name="Inicio">
              {(props) => (
                <PantallaInicio
                  {...props}
                  usuario={usuarioActivo}
                  cerrarSesion={async () => {
                    await supabase.auth.signOut();
                    setUsuarioActivo(null);
                  }}
                />
              )}
            </Stack.Screen>

            <Stack.Screen name="Usuarios">
              {(props) => (
                <PantallaUsuarios {...props} usuarioActivo={usuarioActivo} />
              )}
            </Stack.Screen>
            <Stack.Screen name="AgregarUsuario" component={PantallaAgregarUsuario} />
            <Stack.Screen name="DetalleUsuario" component={PantallaDetalleUsuario} />
            <Stack.Screen name="EditarUsuario" component={PantallaEditarUsuario} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
