

import ClientSelector from "@/components/client-selector";
import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Collapsible } from "@/components/ui/collapsible";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Fonts } from "@/constants/theme";
import { RootState } from "@/store";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, TouchableOpacity } from "react-native";
import { useDispatch, useSelector } from "react-redux";

import { logoutThunk } from "@/store/authSlice";
import { apiFetch } from "@/utils/apiClient";


export default function AccountScreen() {
  const [profile, setProfile] = useState<{
    email?: string;
    first_name?: string;
    last_name?: string;
    clients?: [];
  } | null>(null);

  const dispatch = useDispatch();
  const router = useRouter();
  const access = useSelector((s: RootState) => s.auth.access);
  const refresh = useSelector((s: RootState) => s.auth.refresh);
  const user = useSelector((s: RootState) => s.auth.user);
  const first_name = useSelector((s: RootState) => s.account.first_name);
  const last_name = useSelector((s: RootState) => s.account.last_name);
  const clients = useSelector((s: RootState) => s.account.clients);
  const selected = useSelector((s: RootState) => s.account.selectedClient);

  console.log("STATE")
  console.log(access)
  console.log(refresh)
  console.log(user)
  console.log(first_name)
  console.log(last_name)
  console.log(clients)
  console.log(selected)

  const handleLogout = async () => {
    // const resultAction = await dispatch(logout({ email, password }));

    await dispatch(logoutThunk({ refresh }));

    router.replace("/login");
  };

  async function getProfile() {
    const res = await apiFetch("/api/v1/me/");
    if (res.ok) {
      const data = await res.json();
      setProfile(data);
      console.log(data);
      return data
    } else {
      console.log("Error", res.status);
    }
  }

  useEffect(() => {
    getProfile();
  }, []);

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#D0D0D0", dark: "#353636" }}
      headerImage={
        <IconSymbol
          size={260}
          color="#808080"
          name="person.circle"
          style={styles.headerImage}
        />
      }
    >
      {/* Title */}
      <ThemedView style={styles.titleContainer}>
        <ThemedText
          type="title"
          style={{ fontFamily: Fonts.rounded }}
        >
          Account
        </ThemedText>
      </ThemedView>

      {/* Subtitle */}
      <ThemedText style={styles.subtitle}>
        Review your settings and manage your account.
      </ThemedText>

      {/* USER INFO */}
      <Collapsible title="Profile Information" defaultOpen>
        <ThemedText>
          <ThemedText type="defaultSemiBold">Email:</ThemedText>{" "}
          {profile?.email}
        </ThemedText>

        <ThemedText>
          <ThemedText type="defaultSemiBold">First name:</ThemedText>{" "}
          {first_name ?? "Not set"}
        </ThemedText>

        <ThemedText>
          <ThemedText type="defaultSemiBold">Last name:</ThemedText>{" "}
          {last_name ?? "Not set"}
        </ThemedText>

        <Image
          source={require("@/assets/images/pando-loop-c-300.png")}
          style={styles.profileImage}
        />
      </Collapsible>

      {/* SETTINGS */}
      <Collapsible title="Settings">
        <ThemedText>Manage how your account behaves.</ThemedText>
        
        <ClientSelector />

        <ThemedText>- Notifications</ThemedText>
        <ThemedText>- Security</ThemedText>
        <ThemedText>- Connected apps</ThemedText>
      </Collapsible>

      {/* SUPPORT */}
      <Collapsible title="Support">
        <ThemedText>
          Need help? Contact support or browse FAQs.
        </ThemedText>
      </Collapsible>

      {/* LOGOUT */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <ThemedText style={styles.logoutText}>Logout</ThemedText>
      </TouchableOpacity>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    bottom: -70,
    left: -25,
    position: "absolute",
  },
  titleContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  subtitle: {
    marginBottom: 20,
  },
  profileImage: {
    width: 80,
    height: 80,
    alignSelf: "center",
    marginTop: 20,
    borderRadius: 40,
  },
  logoutButton: {
    marginTop: 40,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: "#d9534f",
    alignItems: "center",
  },
  logoutText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 18,
  },
});