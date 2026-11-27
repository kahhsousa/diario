import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Stack, useRouter, useSegments, Href } from "expo-router";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";

import { AutenticacaoProvider } from "@/context/AutenticacaoContexto";
import { useAutenticacao } from "@/hooks/use.Autenticacao";

// Impede que a tela inicial desapareça antes do carregamento.
void SplashScreen.preventAutoHideAsync();

function Validacoes() {
  const { usuarioContexto, carregando } = useAutenticacao();

  const router = useRouter();
  const segments = useSegments();

  // Carrega as fontes utilizadas no aplicativo.
  const [fontsLoaded] = useFonts({
    HappyMonkeyRegular: require("../../assets/fonts/HappyMonkey-Regular.ttf"),
    Inter24ptRegular: require("../../assets/fonts/Inter_24pt-Regular.ttf"),
    Inter18Bold: require("../../assets/fonts/Inter_18pt-Bold.ttf"),
  });

  // Aguarda as fontes e a restauração da sessão.
  useEffect(() => {
    if (fontsLoaded && !carregando) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded, carregando]);

  // Controla o acesso às páginas públicas e protegidas.
  useEffect(() => {
    if (!fontsLoaded || carregando) {
      return;
    }

    const grupoProtegido = segments[0] === "(auth)";

    console.log("Segmentos:", segments);
    console.log("Grupo protegido:", grupoProtegido);
    console.log("Usuário:", usuarioContexto?.codigo);

    // Usuário não autenticado tentando acessar páginas protegidas.
    if (!usuarioContexto && grupoProtegido) {
      router.replace("/" as Href);
      return;
    }

    // Usuário autenticado tentando acessar páginas públicas.
    if (usuarioContexto && !grupoProtegido) {
      router.replace("/(auth)/registrar" as Href);
    }
  }, [usuarioContexto, fontsLoaded, carregando, segments, router]);

  // Evita renderizar as páginas antes de verificar a sessão.
  if (!fontsLoaded || carregando) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />

      <Stack screenOptions={{ headerShown: false }}>
        {/* Páginas públicas */}
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="cadastro" />
        <Stack.Screen name="sobre" />
        <Stack.Screen name="contato" />

        {/* Grupo de páginas protegidas */}
        <Stack.Screen name="(auth)" />
      </Stack>
    </SafeAreaProvider>
  );
}

export default function RootLayout() {
  return (
    <AutenticacaoProvider>
      <Validacoes />
    </AutenticacaoProvider>
  );
}