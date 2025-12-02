

import { StyleSheet, TouchableOpacity } from "react-native";
import { useState, useContext } from "react";
import { Image } from "expo-image";
import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Collapsible } from "@/components/ui/collapsible";
import { Fonts } from "@/constants/theme";
import { AuthContext } from "../context/AuthContext";
import { useDispatch } from "react-redux";
import { useRouter } from "expo-router";
import { logoutAction } from "@/store/authSlice";

export default function AccountScreen() {
  const authContext = useContext(AuthContext)
  const dispatch = useDispatch();
  const router = useRouter();

  const submitLogout = () => {
    dispatch(logoutAction());
    router.replace("/login");
  };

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
          {authContext?.email}
        </ThemedText>

        <ThemedText>
          <ThemedText type="defaultSemiBold">Name:</ThemedText>{" "}
          {authContext?.name ?? "Not set"}
        </ThemedText>

        <Image
          source={require("@/assets/images/pando-loop-c-300.png")}
          style={styles.profileImage}
        />
      </Collapsible>

      {/* SETTINGS */}
      <Collapsible title="Settings">
        <ThemedText>Manage how your account behaves.</ThemedText>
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
      <TouchableOpacity style={styles.logoutButton} onPress={submitLogout}>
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