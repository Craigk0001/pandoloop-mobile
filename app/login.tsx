import { fetchAccount } from "@/store/accountSlice";
import { login } from "@/store/authSlice";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  ImageBackground, StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { useDispatch } from "react-redux";

import logoImage from "@/assets/images/pando-loop-c-300.png";

const LoginAction = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const handleLogin = async () => {
    setError("");
    setEmailError("");
    if (!email || !password) {
      if (!email) {
        setEmailError("Please enter an email.");
      }
      if (!password) {
        setPasswordError("Please enter a password.");
      }
      return;
    }

    const resultAction = await dispatch(login({ email, password }));

    // await dispatch(fetchAccount());

    if (login.fulfilled.match(resultAction)) {
      await dispatch(fetchAccount());
      router.replace("/(app)");
    } else {
      console.log("resultAction")
      console.log(resultAction)
      const payload = resultAction.payload;
      console.log(payload)
      alert(payload?.detail || "Login failed");
    }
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

        {error ? <Text style={styles.formError}>{error}</Text> : null}

        <TextInput
          placeholder="Enter your email..."
          style={styles.input}
          value={email}
          onChangeText={(text) => setEmail(text)}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        {emailError ? <Text style={styles.error}>{emailError}</Text> : null}


        <View style={{ position: "relative" }}>
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={(text) => setPassword(text)}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.showButton}
          >
            <Text>{showPassword ? "Hide" : "Show"}</Text>
          </TouchableOpacity>
        </View>

        {passwordError ? <Text style={styles.error}>{passwordError}</Text> : null}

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
    marginTop: 12,
    fontSize: 16,
  },
  showButton: {
    position: "absolute",
    right: 14,
    top: 14,
    paddingTop: 14,
    paddingRight: 4,
    paddingBottom: 14,
    paddingLeft: 4,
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

export default LoginAction;