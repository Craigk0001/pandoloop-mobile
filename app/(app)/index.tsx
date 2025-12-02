import { Text, View, StyleSheet, ImageBackground, TouchableOpacity } from "react-native";

import logoImage from "@/assets/images/pando-loop-c-300.png"

export default function Index() {

  return (
    <View style={styles.container}>
      <ImageBackground
      source={logoImage}
      style={styles.logo}
      resizeMode="contain"
      />
      <Text style={styles.brand}>Pando Loop</Text>
      <Text style={styles.tagline}>Smart tools for modern property management.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container:{
    paddingHorizontal:20,
  },
  logo: {
    width: 40,
    height: 40,
    marginBottom: 5,
    marginTop: 80,
    alignSelf: "center"
  },
  brand: {
    fontSize: 40,
    fontWeight: "700",
    color: "#222",
    textAlign: "center",
  },
  tagline: {
    marginTop: 8,
    fontSize: 18,
    color: "#555",
    textAlign: "center",
    fontWeight: "400",
    maxWidth: "100%",
    lineHeight: 24,
  },
  button: {
    backgroundColor: 'black',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    margin:20,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
  },
})