import { Stack } from "expo-router";

import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

export default function KeyLayout() {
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
          title: "Key details", // or ""
          headerShown: true,
        }}
      />

      <Stack.Screen
        name="edit-notes"
        options={{
          title: "Update notes",
          presentation: "modal",
          headerShown: true,
        }}
      />
    </Stack>
  );
}
