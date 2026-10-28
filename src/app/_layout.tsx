import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    HappyMonkeyRegular: require("../../assets/fonts/HappyMonkey-Regular.ttf"),
    Inter24ptRegular: require("../../assets/fonts/Inter_24pt-Regular.ttf"),
    Inter18Bold: require("../../assets/fonts/Inter_18pt-Bold.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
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

        {/* Grupo de páginas do aplicativo */}
        <Stack.Screen name="(auth)" />
      </Stack>
    </SafeAreaProvider>
  );
}
