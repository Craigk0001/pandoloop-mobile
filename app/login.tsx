import {
  ImageBackground, StyleSheet,
  TextInput,
  Text,
  TouchableOpacity, Pressable,
  View,
} from "react-native";
import { useDispatch } from "react-redux";
import { useState, useContext } from "react";
import { Link, useRouter } from "expo-router";
import { loginAction } from "@/store/authSlice";

import logoImage from "@/assets/images/pando-loop-c-300.png"

const login = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  

  const handleLogin = async () => {
    setError("");
    if (!email || !password) {
      setError("All fields are required");
      return;
    }

    const response = await fetch("http://172.23.144.1:8001/api/v1/auth/login/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    console.log(data)
    console.log(data.access)
    console.log(data.refresh)

    if (!response.ok) {
      throw new Error(data?.detail || "Invalid login");
    }

    dispatch(loginAction());
    router.replace("/");
  };

  return (
    <View style={styles.container}>
      <View>
        <ImageBackground
        source={logoImage}
        style={styles.logo}
        resizeMode="contain"
        />
        <Text style={styles.brand}>Pando Loop</Text>
        <Text style={styles.headline}>
          Login
        </Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TextInput
          placeholder="Enter your email..."
          style={styles.input}
          value={email}
          onChangeText={(text) => setEmail(text)}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={(text) => setPassword(text)}
          secureTextEntry
        />

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>
        <Link href="/register" style={styles.link}>
          Don't have an account? Register
        </Link>
      </View>
    </View>
  );
};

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
    backgroundColor: "black",
    padding: 12,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 20,
  },
  buttonText: {
    color: "white",
    fontSize: 18,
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

export default login;