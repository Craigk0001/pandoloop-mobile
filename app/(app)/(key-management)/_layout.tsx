import { Stack } from "expo-router";

import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

export default function KeyManagementLayout() {
  const colorScheme = useColorScheme();

  return (
    <Stack
      screenOptions={{
        headerTitleAlign: "center",
        headerTintColor: Colors[colorScheme ?? "light"].tint,
        headerStyle: {
          backgroundColor: Colors[colorScheme ?? "light"].background,
        },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: "Keys",
          headerShown: false,
          headerLeft: () => null,
        }}
      />

      <Stack.Screen
        name="find-key"
        options={{
          title: "Find key",
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="[keyId]"
        options={{
          title: "Key details",
          presentation: "card",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="return-key"
        options={{
          title: "Return key",
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="signout-key"
        options={{
          title: "Signout keys",
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="signout-confirmation"
        options={{
          title: "Signout confirmation",
          presentation: "card",
        }}
      />
    </Stack>
  );
}
