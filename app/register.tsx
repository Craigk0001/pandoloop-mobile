import React, { useState } from "react";
import { ImageBackground, View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { Link, router } from "expo-router";
import { useDispatch } from "react-redux";
import { loginAction } from "@/store/authSlice";

import logoImage from "@/assets/images/pando-loop-c-300.png"

export default function Register() {
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [error, setError] = useState("");

  function handleRegister() {
    setError("");

    if (!email || !pw || !confirmPw) {
      setError("All fields are required");
      return;
    }
    if (pw !== confirmPw) {
      setError("Passwords do not match");
      return;
    }

    // Here you'd normally call your API to create the user
    // If successful:
    dispatch(loginAction()); // update redux state → persistent
    router.replace("/(app)");
  }

  return (
    <View style={styles.container}>
      <ImageBackground
      source={logoImage}
      style={styles.logo}
      resizeMode="contain"
      />
      <Text style={styles.brand}>Pando Loop</Text>
      <Text style={styles.headline}>Create Account</Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TextInput
        placeholder="Email"
        value={email}
        autoCapitalize="none"
        onChangeText={setEmail}
        style={styles.input}
      />

      <TextInput
        placeholder="Password"
        value={pw}
        onChangeText={setPw}
        secureTextEntry
        style={styles.input}
      />

      <TextInput
        placeholder="Confirm Password"
        value={confirmPw}
        secureTextEntry
        onChangeText={setConfirmPw}
        style={styles.input}
      />

      <Pressable onPress={handleRegister} style={styles.button}>
        <Text style={styles.buttonText}>Sign Up</Text>
      </Pressable>

      <Link href="/login" style={styles.link}>
        Already have an account? Log in
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  logo: {
    width: 40,
    height: 40,
    marginBottom: 5,
    marginTop: 40,
    alignSelf: "center"
  },
  brand: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
    color: "#222",
    textAlign: "center",
  },
  headline: {
    textAlign: "center",
    marginBottom: 20,
    fontWeight: 700,
    fontSize:30,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#000",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 20,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  link: {
    textAlign: "center",
    color: "#2a6bff",
    fontSize: 15,
  },
  error: {
    color: "crimson",
    textAlign: "center",
    marginBottom: 15,
  },
});