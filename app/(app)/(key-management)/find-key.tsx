import { RootState } from "@/store";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";

import { apiFetch } from "@/utils/apiClient";

interface KeyType {
  id: string;
  property_address: string;
  key_tag: string;
  status: "Signed in" | "Signed out";
  signed_out_to?: { type?: string; name?: string } | null;
  signed_out_at?: string;
  since_sign_out?: string;
}

export default function FindKey() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [signedOutKeys, setSignedOutKeys] = useState<KeyType[]>([]);
  const selectedClient = useSelector(
    (s: RootState) => s.account.selectedClient,
  );

  async function getSignedOutKeys() {
    setLoading(true);
    try {
      const selectedClientId = selectedClient?.xid;
      const res = await apiFetch(`/api/v1/key?client_id=${selectedClientId}`, {
        headers: {
          "X-Client-Id": selectedClientId,
        },
      });
      if (res.ok) {
        const data: KeyType[] = await res.json();
        setSignedOutKeys(data);
      } else {
        console.log("Error fetching keys", res.status);
      }
    } catch (err) {
      console.log("API error:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getSignedOutKeys();
  }, []);

  const results = signedOutKeys.filter((key) =>
    key.property_address.toLowerCase().includes(query.toLowerCase()),
  );

  const handleKeyPress = (key: KeyType) => {
    // navigate to key details page and pass property data as params
    router.push({
      pathname: "/[keyId]",
      params: { keyId: key.xid },
    });
  };

  const renderResult = ({ item }: { item: KeyType }) => (
    <TouchableOpacity style={styles.card} onPress={() => handleKeyPress(item)}>
      <View>
        <Text numberOfLines={1} style={styles.address}>
          {item.property_address}
        </Text>
        <Text style={styles.details}>Key Tag: {item.key_tag}</Text>
        <View style={styles.statusContainer}>
          {item.status === "Signed out" && (
            <Text style={[styles.status, styles.advertised]}>Signed out</Text>
          )}
        </View>
        {item.signed_out_to && (
          <Text style={styles.meta}>
            Signed out to: {item.signed_out_to?.name}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by address, agent, or code..."
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery("")}>
            <FontAwesome5 name="times" size={18} color="#888" />
          </TouchableOpacity>
        )}
      </View>

      {/* Loading State */}
      {loading && <ActivityIndicator size="large" style={{ marginTop: 20 }} />}

      {/* Empty State */}
      {!loading && results.length === 0 && (
        <Text style={styles.emptyText}>No keys found for this address.</Text>
      )}

      {/* Results List */}
      {!loading && results.length > 0 && (
        <FlatList
          style={{ marginTop: 20 }}
          data={results}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderResult}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#111",
  },
  subtitle: {
    fontSize: 16,
    color: "#555",
    marginBottom: 20,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingVertical: 10,
    paddingLeft: 6,
    paddingRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  searchInput: {
    flex: 1,
    paddingVertical: 0,
    marginVertical: 0,
    // outlineStyle: "none", // Only needed for the web, not android or ios.
  },
  emptyText: {
    marginTop: 40,
    textAlign: "center",
    color: "#777",
    fontSize: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    boxShadow: "0 2px 2px rgba(0,0,0,0.15)",
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  property: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },
  meta: {
    fontSize: 14,
    color: "#555",
    marginTop: 4,
  },
  checkedIn: {
    color: "green",
  },
  checkedOut: {
    color: "red",
  },

  address: { fontWeight: "bold", fontSize: 16, marginBottom: 5 },
  details: { color: "#555", marginBottom: 5 },
  statusContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginVertical: -2,
  },
  status: {
    marginRight: 5,
    marginBottom: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 12,
    color: "#fff",
  },
  advertised: { backgroundColor: "#28a745" },
});
