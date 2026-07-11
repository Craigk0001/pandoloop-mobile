import logoImage from "@/assets/images/pando-loop-c-300.png";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { router } from "expo-router";
import {
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Index({ navigation }: any) {
  const categories = [
    {
      title: "Key management",
      description: "Manage and assign keys",
      route: "(key-management)",
      icon: "key",
    },
    {
      title: "Properties",
      description: "View and manage properties",
      route: "(property-management)",
      icon: "building",
    },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ImageBackground
        source={logoImage}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.brand}>Pando Loop</Text>
      <Text style={styles.tagline}>
        Smart tools for modern property management.
      </Text>

      <View style={styles.grid}>
        {categories.map((cat, index) => (
          <TouchableOpacity
            key={index}
            style={styles.card}
            onPress={() => router.push(cat.route)}
          >
            <FontAwesome5
              name={cat.icon}
              size={22}
              color="#fff"
              style={styles.icon}
            />
            <Text style={styles.cardTitle}>{cat.title}</Text>
            <Text style={styles.cardDescription}>{cat.description}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
  },
  logo: {
    width: 40,
    height: 40,
    marginBottom: 5,
    marginTop: 40,
    alignSelf: "center",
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
    marginBottom: 30,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  card: {
    width: "45%", // two per row reliably
    backgroundColor: "#000",
    borderRadius: 12,
    padding: 20,
    margin: 8, // spacing between cards
    alignItems: "center",
  },
  icon: {
    marginBottom: 12,
  },
  cardTitle: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "600",
    textAlign: "center",
  },
  cardDescription: {
    color: "#ccc",
    fontSize: 14,
    textAlign: "center",
    marginTop: 4,
  },
});

// import { Text, View } from 'react-native';

// export default function App() {
//   console.log("[App]")
//   return (
//     <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
//       <Text>RESET SUCCESS</Text>
//     </View>
//   );
// }
