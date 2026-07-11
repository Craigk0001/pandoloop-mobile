import { useEffect, useState } from 'react';
import { useAppUpdates } from "@/hooks/use-update-checker";
import { persistor, RootState, store } from "@/store";
import { Stack, useRouter, useSegments, Redirect } from "expo-router";
import { Text, View, ActivityIndicator } from "react-native";
import "react-native-reanimated";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Provider, useSelector } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";

// export const unstable_settings = {
//   anchor: "(tabs)",
// };
export const unstable_settings = {
  initialRouteName: '(app)', 
};

const InitialLayout = () => {
  const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn);
  const segments = useSegments();
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  console.log('[InitialLayout] pre update checks.');
  useAppUpdates();
  console.log('[InitialLayout] post update checks.');

  useEffect(() => {
    // Wait until Redux persist gate finishes loading (handled by parent)
    setIsReady(true);
  }, []);

  // if (isLoggedIn) {
  //   return <Redirect href="/(app)" />;
  // }

  useEffect(() => {
    if (!isReady) return;

    // Check if the user is currently inside the (app) group
    const inAuthGroup = segments[0] === '(app)';

    if (!isLoggedIn && inAuthGroup) {
      // Redirect to login if not logged in but trying to view app screens
      router.replace('/login');
    } else if (isLoggedIn && !inAuthGroup) {
      // Redirect to app if logged in but sitting on login/register screens
      router.replace('/(app)');
    }
  }, [isLoggedIn, segments, isReady]);


  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }


  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={isLoggedIn}>
        <Stack.Screen name="(app)" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!isLoggedIn}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
  // return (
  //   <Stack screenOptions={{ headerShown: false }}>
  //     <Stack.Screen name="login" options={{ headerShown: false }} />
  //     <Stack.Screen name="register" options={{ headerShown: false }} />
  //   </Stack>
  // );
};

export default function RootLayout() {
  console.log("[RootLayout]");
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <PersistGate loading={<Text>Loading…</Text>} persistor={persistor}>
          <SafeAreaView style={{ flex: 1 }} edges={["bottom", "left", "right"]}>
            <InitialLayout />
          </SafeAreaView>
        </PersistGate>
      </Provider>
    </SafeAreaProvider>
  );
}
