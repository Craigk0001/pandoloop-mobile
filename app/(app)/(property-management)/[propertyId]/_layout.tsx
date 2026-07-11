import { Stack } from "expo-router";

export default function PropertyLayout() {
  return (
    <Stack
      screenOptions={{
        headerTitle: "", // ← empty title
        headerShadowVisible: false,
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: "Property overview",
          headerShown: true,
        }}
      />

      <Stack.Screen
        name="change-cover-photo"
        options={{
          title: "Change cover photo",
          headerShown: true,
        }}
      />

      <Stack.Screen
        name="asset/[assetXid]"
        options={{
          title: "Update asset",
          presentation: "modal",
          headerShown: true,
        }}
      />

      <Stack.Screen
        name="asset/add"
        options={{
          title: "Add asset",
          presentation: "modal",
          headerShown: true,
        }}
      />

      <Stack.Screen
        name="alarm/[alarmXid]"
        options={{
          title: "Update alarm",
          presentation: "modal",
          headerShown: true,
        }}
      />

      <Stack.Screen
        name="alarm/add"
        options={{
          title: "Add alarm",
          presentation: "modal",
          headerShown: true,
        }}
      />
    </Stack>
  );
}
