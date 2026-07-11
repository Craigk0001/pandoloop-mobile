import logoImage from "@/assets/images/pando-loop-c-300.png";
import { RootState } from "@/store";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import Checkbox from "expo-checkbox";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ImageBackground,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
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
  signed_out_to?: {
    type?: string;
    name?: string;
  } | null;
  signed_out_at?: string;
  since_sign_out?: string;
}

export default function KeyManagementIndex() {
  const actions = [
    {
      title: "Find key",
      description: "Search for keys by number or property",
      route: "find-key",
      icon: "search",
    },
    {
      title: "Sign out key",
      description: "Assign a key to a user or contractor",
      route: "signout-key",
      icon: "sign-out-alt",
    },
    {
      title: "Return key",
      description: "Log a key that's been returned",
      route: "return-key",
      icon: "sign-in-alt",
    },
  ];

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);

    getSignedOutKeys().finally(() => {
      setRefreshing(false);
    });
  };

  const [loading, setLoading] = useState(false);
  const [signedOutKeys, setSignedOutKeys] = useState<KeyType[]>([]);
  const selectedClient = useSelector(
    (s: RootState) => s.account.selectedClient,
  );
  const [selected, setSelected] = useState([]);

  async function getSignedOutKeys() {
    setLoading(true);
    try {
      const selectedClientId = selectedClient?.xid;
      const res = await apiFetch(
        `/api/v1/key/signed-out?client_id=${selectedClientId}`,
        {
          headers: {
            "X-Client-Id": selectedClientId,
          },
        },
      );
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

  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((itemId) => itemId !== id)
        : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    if (selected.length === signedOutKeys.length) {
      setSelected([]);
    } else {
      setSelected(signedOutKeys.map((k) => k.id));
    }
  };

  const clearAll = () => {
    console.log("clearAll");
    setSelected([]);
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={[styles.container, { flexGrow: 1 }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#0071c6"
            colors={["#0071c6"]}
          />
        }
      >
        <ImageBackground
          source={logoImage}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.heading}>Key management</Text>
        <Text style={styles.subheading}>Choose an action to continue.</Text>

        <View style={styles.list}>
          {actions.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.card}
              onPress={() => router.push(item.route)}
            >
              <FontAwesome5
                name={item.icon}
                size={22}
                color="#fff"
                style={styles.icon}
              />
              <View style={styles.cardText}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardDescription}>{item.description}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.heading}>Signed out keys</Text>
        <Text style={styles.subheading}>Select keys for bulk actions</Text>

        {/* Select All */}
        <View style={styles.selectAllRow}>
          <Checkbox
            value={
              selected.length === signedOutKeys.length &&
              signedOutKeys.length > 0
            }
            onValueChange={toggleSelectAll}
          />
          <Text style={styles.selectAllText}>Select All</Text>
        </View>

        {/* Loading State */}
        {loading && (
          <ActivityIndicator size="large" style={{ marginTop: 20 }} />
        )}

        {/* Empty State */}
        {!loading && signedOutKeys.length === 0 && (
          <Text style={styles.emptyText}>No keys found for this address.</Text>
        )}

        {/* Keys List */}
        {signedOutKeys.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.keyCard}
            onPress={() => toggleSelect(item.id)}
            activeOpacity={0.8}
          >
            <Checkbox
              value={selected.includes(item.id)}
              onValueChange={() => toggleSelect(item.id)}
              style={styles.checkbox}
            />

            <View style={styles.keyContent}>
              <Text style={styles.keyTag}>{item.key_tag}</Text>
              <Text style={styles.keyAddress}>{item.property_address}</Text>

              <View style={{ marginTop: 6 }}>
                <Text style={styles.keyInfo}>
                  <Text style={styles.bold}>Signed out to:</Text>{" "}
                  {item.signed_out_to?.name || "—"}
                </Text>
                <Text style={styles.keyInfo}>
                  <Text style={styles.bold}>At:</Text>{" "}
                  {item.signed_out_at || "—"}{" "}
                  {"(" + item.since_sign_out + " ago)" || ""}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Bulk Actions Bar (Floating) */}
      {selected.length > 0 && (
        <View style={styles.bulkBar}>
          <Text style={styles.bulkCount}>{selected.length} selected</Text>

          <View style={styles.bulkButtons}>
            <Pressable style={styles.button}>
              <Text style={styles.buttonText}>Mark returned</Text>
            </Pressable>

            <Pressable style={styles.button} onPress={clearAll}>
              <Text style={styles.buttonText}>Clear</Text>
            </Pressable>
            {/* <Pressable style={styles.button}>
              <Text style={styles.buttonText}>Report lost</Text>
            </Pressable> */}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  logo: {
    width: 40,
    height: 40,
    marginBottom: 5,
    marginTop: 40,
    alignSelf: "center",
  },
  heading: {
    fontSize: 32,
    fontWeight: "700",
    color: "#222",
    textAlign: "center",
  },
  subheading: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 30,
  },
  emptyText: {
    marginTop: 40,
    textAlign: "center",
    color: "#777",
    fontSize: 16,
  },
  list: {
    width: "100%",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#000",
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  icon: {
    width: 42,
    height: 42,
    marginRight: 16,
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
  },
  cardDescription: {
    color: "#ccc",
    fontSize: 14,
    lineHeight: 20,
  },

  selectAllRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  selectAllText: {
    fontSize: 16,
    marginLeft: 6,
  },
  checkbox: {
    marginRight: 10,
    marginVertical: "auto",
  },

  keyCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    flexDirection: "row",
    boxShadow: "0 2px 2px rgba(0,0,0,0.15)",
  },
  keyContent: {
    marginLeft: 10,
    flex: 1,
  },
  keyTag: {
    fontSize: 16,
    fontWeight: "600",
  },
  keyAddress: {
    color: "#777",
    marginTop: 2,
  },
  keyInfo: {
    fontSize: 13,
    color: "#444",
    marginTop: 2,
  },
  bold: {
    fontWeight: "600",
  },

  bulkBar: {
    position: "absolute",
    top: 70,
    left: 16,
    right: 16,
    backgroundColor: "#000060",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,

    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    // Shadow (iOS)
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },

    // Elevation (Android)
    elevation: 6,
  },
  bulkButtons: {
    flexDirection: "row",
  },
  button: {
    backgroundColor: "#fff",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginLeft: 8,
  },
  buttonText: {
    color: "#000",
    fontSize: 14,
    fontWeight: "600",
  },
  bulkCount: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
  },
});
