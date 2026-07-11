import React, { useState } from "react";
import { ImageBackground, View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { Link, useRouter } from "expo-router";
import { useDispatch } from "react-redux";
import { LoginAction } from "@/store/authSlice";

import logoImage from "@/assets/images/pando-loop-c-300.png"

export default function Register() {
  const dispatch = useDispatch();
  const router = useRouter();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");

  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  const handleRegister = async () => {
    setError("");
    setEmailError("");
    setConfirmPasswordError("");
    setPasswordError("");
    if (!email || !password || !confirmPassword) {
      if (!email) {
        setEmailError("Please enter an email.");
      }
      if (!password) {
        setPasswordError("Please enter a password.");
      }
      if (!confirmPassword) {
        setConfirmPasswordError("Please confirm your password.");
      }
      return;
    }
    if (password !== confirmPassword) {
      setConfirmPasswordError("Your passwords do not match.");
      return;
    }

    const response = await fetch("http://192.168.1.137:8001/api/v1/auth/register/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: email,
        email: email,
        password1: password,
        password2: confirmPassword,
      })
    });

    const data = await response.json();

    console.log(data)
    console.log(data.key)

    console.log(response)
    if (!response.ok) {
      setError("Invalid login")
      if (data.email) {
        setEmailError(data.email)
      }
      if (data.password1) {
        setPasswordError(data.password1)
      }
      if (data.password2) {
        setConfirmPasswordError(data.password2)
      }

      // throw new Error(data?.detail || "Invalid login");
    } else {
      console.log("FINE?")

      const loginResponse = await fetch("http://192.168.1.137:8001/api/v1/auth/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password
        })
      });

      const loginData = await loginResponse.json();

      if (loginResponse.ok) {
        console.log("JWT tokens:", loginData);

        // loginData = { access, refresh }
        dispatch(LoginAction());
        router.replace("/");
      } else {
        setError("Registered, but login failed.");
      }
    }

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

      {error ? <Text style={styles.formError}>{error}</Text> : null}

      <TextInput
        placeholder="Email"
        value={email}
        autoCapitalize="none"
        onChangeText={setEmail}
        style={styles.input}
      />
      {emailError ? <Text style={styles.error}>{emailError}</Text> : null}

      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
      />
      {passwordError ? <Text style={styles.error}>{passwordError}</Text> : null}

      <TextInput
        placeholder="Confirm Password"
        value={confirmPassword}
        secureTextEntry
        onChangeText={setConfirmPassword}
        style={styles.input}
      />
      {confirmPasswordError ? <Text style={styles.error}>{confirmPasswordError}</Text> : null}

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
    marginTop: 12,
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
  formError: {
    color: "crimson",
    textAlign: "center",
    marginTop: 5,
    paddingTop: 5,
    paddingBottom: 5,
    borderColor: "crimson",
    borderStyle: "solid",
    borderRadius: 3,
    borderWidth: 1,
  },
  error: {
    color: "crimson",
    textAlign: "left",
    marginTop: 5,
  },
});