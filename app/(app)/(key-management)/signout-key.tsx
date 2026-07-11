import { RootState } from "@/store";
import { apiFetch } from "@/utils/apiClient";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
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

export interface KeyItem {
  id: string;
  xid: string;
  property_address: string;
  key_tag: string;
  status: "Signed in" | "Signed out";
  signed_out_to?: {
    type?: string;
    name?: string;
  } | null;
  signed_out_at?: string;
  since_sign_out?: string;
  external_note?: string;
  internal_note?: string;
}

export default function SignOutKeysScreen() {
  const [loading, setLoading] = useState(false);
  const [keyReults, setKeyReults] = useState<KeyItem[]>([]);
  const selectedClient = useSelector(
    (s: RootState) => s.account.selectedClient,
  );
  const [query, setQuery] = useState("");
  const [selectedKeys, setSelectedKeys] = useState<KeyItem[]>([]);

  async function getAllKeys() {
    setLoading(true);
    try {
      const selectedClientId = selectedClient?.xid;
      const res = await apiFetch(`/api/v1/key?client_id=${selectedClientId}`, {
        headers: {
          "X-Client-Id": selectedClientId,
        },
      });
      if (res.ok) {
        const data: KeyItem[] = await res.json();
        console.log(data);
        setKeyReults(data);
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
    getAllKeys();
  }, []);

  const toggleKey = (item: KeyItem) => {
    setSelectedKeys((prev) => {
      const exists = prev.find((k) => k.xid === item.xid);
      if (exists) {
        return prev.filter((k) => k.xid !== item.xid);
      }
      return [...prev, item];
    });
  };

  const results = keyReults.filter((k) =>
    k.property_address.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <View style={styles.container}>
      {/* Search */}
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
          data={results}
          keyExtractor={(item) => item.xid}
          renderItem={({ item }) => {
            const selected = selectedKeys.some((k) => k.xid === item.xid);
            return (
              <TouchableOpacity
                onPress={() => {
                  if (item.status === "Signed in") {
                    toggleKey(item);
                  }
                }}
                style={[
                  styles.keyCard,
                  item.status === "Signed out"
                    ? styles.keyCardDisabled
                    : selected
                      ? styles.keyCardSelected
                      : null,
                ]}
              >
                <Text
                  style={{
                    fontWeight: "600",
                    color: item.status === "Signed out" ? "#bababa" : "black",
                  }}
                >
                  {item.property_address}
                </Text>
                <Text style={{ fontSize: 12, color: "#666" }}>
                  {item.key_tag}
                </Text>
                {item.external_note && (
                  <Text style={{ fontSize: 12, color: "#666" }}>
                    {item.external_note}
                  </Text>
                )}
                {item?.signed_out_to && (
                  <Text style={{ fontSize: 12, color: "#ff0000" }}>
                    {item.signed_out_to?.name}
                    {item.since_sign_out
                      ? " - " + item.since_sign_out + " ago"
                      : ""}
                  </Text>
                )}
              </TouchableOpacity>
            );
          }}
        />
      )}

      {/* Action */}
      <TouchableOpacity
        disabled={selectedKeys.length === 0}
        onPress={() =>
          router.push({
            pathname: "signout-confirmation",
            params: { selectedKeys: JSON.stringify(selectedKeys) },
          })
        }
        style={{
          marginTop: 16,
          padding: 14,
          borderRadius: 8,
          backgroundColor: selectedKeys.length === 0 ? "#ccc" : "#4CAF50",
        }}
      >
        <Text style={{ color: "#fff", textAlign: "center", fontWeight: "600" }}>
          Sign out {selectedKeys.length} key(s)
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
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

  keyCard: {
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
    marginBottom: 10,
  },
  keyCardDisabled: {
    borderColor: "#ebebeb",
    backgroundColor: "#e6e6e6",
    color: "#a4a4a4",
  },
  keyCardSelected: {
    borderColor: "#4CAF50",
    backgroundColor: "#E8F5E9",
  },
});
