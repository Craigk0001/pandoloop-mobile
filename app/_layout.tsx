import { useEffect } from 'react';
import { useAppUpdates } from "@/hooks/use-update-checker";
import { persistor, RootState, store } from "@/store";
import { Stack, Redirect, useSegments } from "expo-router";
import { Text } from "react-native";
import "react-native-reanimated";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Provider, useSelector } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";

// export const unstable_settings = {
//   anchor: "(tabs)",
// };
// export const unstable_settings = {
//   // initialRouteName: '(app)',
//   initialRouteName: 'login',
// };

const InitialLayout = () => {
  const segments = useSegments();
  console.log("segments =", segments);

  const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn);
  
  console.log("isLoggedIn =", isLoggedIn);

  // useEffect(() => {
  console.log('[InitialLayout] pre update checks.');
  // useAppUpdates();
  console.log('[InitialLayout] post update checks.');
  // }, []);

  // if (!isLoggedIn) {
  //   return <Redirect href="/login" />;
  // }

  // if (isLoggedIn) {
  //   return <Redirect href="/(app)" />;
  // }

  console.log("Not redirected.");

  // return (
  //   <Stack screenOptions={{ headerShown: false }}>
  //       <Stack.Screen name="login" />
  //   </Stack>
  // );

  // return (
  //   <Text style={{ color: "white" }}>
  //       Hello
  //   </Text>
  // );

  // return (
  //   <Stack screenOptions={{ headerShown: false }}>
  //     <Stack.Screen name="login" />
  //     <Stack.Screen name="register" />
  //     <Stack.Screen name="(app)" />
  //   </Stack>
  // );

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
