import { View, Text, StyleSheet, ImageBackground, Pressable } from 'react-native'
import React from 'react'
import { Link } from 'expo-router'

import logoImage from "@/assets/images/pando-loop-c-300.png"

const app = () => {
  return (
    <View style={styles.container}>
      <ImageBackground
        source={logoImage}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.brand}>Pando Loop</Text>
      <Text style={styles.tagline}>Smart tools for modern property management.</Text>
      <Link href="/explore" asChild>
        <Pressable style={styles.button}>
          <Text style={styles.buttonText}>Login</Text>
        </Pressable>
      </Link>
    </View>
  )
}

export default app

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  logo: {
    width: 180,
    height: 180,
    marginBottom: 20,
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
    maxWidth: 260,
    lineHeight: 24,
  },
  link: {
    marginTop: 8,
    fontSize: 18,
    color: "#555",
    textAlign: "center",
    fontWeight: "400",
    maxWidth: 260,
    lineHeight: 24,
  },
  button: {
    marginTop: 24,
    backgroundColor: '#5a62ff',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2, // subtle shadow for android
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: "600",
  }
})