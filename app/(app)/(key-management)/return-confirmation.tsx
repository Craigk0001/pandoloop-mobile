import Checkbox from "expo-checkbox";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { apiFetch, apiRequest } from "@/utils/apiClient";

interface KeyType {
  id: string;
  property_address: string;
  key_tag: string;
}

export default function MarkReturnedScreen() {
  const { selectedKeyIds } = useLocalSearchParams();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [keys, setKeys] = useState<KeyType[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    console.log("useEffect");
    console.log(selectedKeyIds);
    if (selectedKeyIds) {
      const parsed =
        typeof selectedKeyIds === "string" ? selectedKeyIds.split(",") : [];
      console.log("parsed");
      console.log(parsed);
      setSelectedIds(parsed);
      fetchKeys(parsed);
    }
  }, []);

  const fetchKeys = async (ids: string[]) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      ids.forEach((id) => params.append("xids", id));
      const data = await apiRequest(`/api/v1/key?${params.toString()}`, "GET");

      console.log("fetchKeys");
      console.log(data);
      setKeys(data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((itemId) => itemId !== id)
        : [...prev, id],
    );
  };

  const handleConfirm = async () => {
    try {
      const res = await apiFetch(`/api/v1/key/mark-returned`, {
        method: "POST",
        body: JSON.stringify({ ids: selectedIds }),
      });

      if (res.ok) {
        router.replace("/"); // go back to list
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>Confirm return</Text>
        <Text style={styles.subheading}>Review and confirm selected keys</Text>

        {keys.map((item) => (
          <TouchableOpacity
            key={item.xid}
            style={styles.card}
            onPress={() => toggleSelect(item.xid)}
          >
            <Checkbox value={selectedIds.includes(item.xid)} />

            <View style={{ marginLeft: 10 }}>
              <Text style={styles.keyTag}>{item.key_tag}</Text>
              <Text style={styles.keyAddress}>{item.property_address}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Bottom confirm bar */}
      <View style={styles.footer}>
        <Text style={styles.count}>{selectedIds.length} selected</Text>

        <Pressable
          style={[
            styles.confirmButton,
            selectedIds.length === 0 && { opacity: 0.5 },
          ]}
          disabled={selectedIds.length === 0}
          onPress={handleConfirm}
        >
          <Text style={styles.confirmText}>Confirm Return</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  heading: {
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
  },
  subheading: {
    textAlign: "center",
    color: "#666",
    marginBottom: 20,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,

    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  keyTag: {
    fontWeight: "600",
    fontSize: 16,
  },
  keyAddress: {
    color: "#777",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#000",
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  count: {
    color: "#fff",
  },
  confirmButton: {
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  confirmText: {
    fontWeight: "600",
  },
});
