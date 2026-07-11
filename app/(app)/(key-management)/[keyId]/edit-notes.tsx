import { apiFetch } from "@/utils/apiClient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function EditNotes() {
  const { keyId, internal, external } = useLocalSearchParams();
  const router = useRouter();

  const [keyDetails, setKeyDetails] = useState(null);
  const [showFullKey, setShowFullKey] = useState(false);
  const [internalNotes, setInternalNotes] = useState(internal || "");
  const [externalNotes, setExternalNotes] = useState(external || "");

  useEffect(() => {
    async function fetchKeyDetails() {
      const res = await apiFetch(`/api/v1/key/${keyId}/`);
      if (res.ok) {
        const data = await res.json();
        console.log(data);
        setKeyDetails(data);
        setInternalNotes(data.internal_notes);
        setExternalNotes(data.external_notes);
      } else {
        console.warn(res);
      }
    }
    fetchKeyDetails();
  }, [keyId]);

  async function handleSave() {
    const res = await apiFetch(`/api/v1/key/${keyId}/`, {
      method: "PATCH",
      body: JSON.stringify({
        internal_notes: internalNotes,
        external_notes: externalNotes,
      }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (res.ok) {
      router.back();
    }
  }

  if (!keyDetails)
    return <ActivityIndicator size="large" style={{ marginTop: 20 }} />;

  return (
    <View style={styles.container}>
      {/* Tag details */}
      <View>
        {/* <Text style={styles.keyNumberText}>{keyDetails.masked_key_tag}</Text> */}
        <TouchableOpacity onPress={() => setShowFullKey(!showFullKey)}>
          <Text style={styles.keyNumberText}>
            {showFullKey ? keyDetails.full_key_tag : keyDetails.masked_key_tag}
          </Text>
          <Text style={styles.revealText}>
            {showFullKey ? "Tap to hide" : "Tap to reveal"}
          </Text>
        </TouchableOpacity>
        <Text style={styles.propertyText}>{keyDetails.property_instance}</Text>
      </View>

      <Text style={styles.label}>Internal notes</Text>
      <TextInput
        style={styles.input}
        multiline
        value={internalNotes}
        onChangeText={setInternalNotes}
      />

      <Text style={styles.label}>External notes</Text>
      <TextInput
        style={styles.input}
        multiline
        value={externalNotes}
        onChangeText={setExternalNotes}
      />

      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>Save</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },

  card: {
    backgroundColor: "#fff",
    margin: 12,
    padding: 16,
    borderRadius: 12,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },

  keyNumberText: {
    fontSize: 26,
    fontWeight: "600",
    marginBottom: 6,
    textAlign: "center",
  },
  revealText: {
    textAlign: "center",
    color: "#007bff",
    fontSize: 12,
    marginTop: 4,
  },
  propertyText: {
    color: "#555",
    marginBottom: 2,
    textAlign: "center",
  },

  label: {
    fontWeight: "600",
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    minHeight: 80,
    textAlignVertical: "top",
  },
  button: {
    marginTop: 20,
    backgroundColor: "#007bff",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
