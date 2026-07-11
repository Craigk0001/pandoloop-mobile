import { apiFetch } from "@/utils/apiClient";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

export default function AddAssetScreen() {
  const { propertyId } = useLocalSearchParams();

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [installedOn, setInstalledOn] = useState<string | null>(null);
  const [isChattel, setIsChattel] = useState(false);
  const [isGas, setIsGas] = useState(false);
  const [isElectric, setIsElectric] = useState(false);
  const [isRemoved, setIsRemoved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  const handleSave = async () => {
    if (!name || !location) {
      Alert.alert("Missing info", "Please complete all required fields");
      return;
    }

    setSaving(true);

    try {
      const res = await apiFetch(`/api/v1/property/${propertyId}/asset/`, {
        method: "POST",
        body: JSON.stringify({
          name,
          location,
          description,
          installed_on: installedOn,
          is_chattel: isChattel,
          is_gas: isGas,
          is_electric: isElectric,
          is_removed: isRemoved,
        }),
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) throw new Error("Failed to create asset");

      const data = await res.json();

      router.replace({
        pathname: `/${propertyId}`, // go back to property overview
        params: { propertyId, newAssetXid: data.xid }, // <-- pass the new asset
      });
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.section}>
        <Text style={styles.label}>Name *</Text>
        <TextInput value={name} onChangeText={setName} style={styles.input} />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Location *</Text>
        <TextInput
          value={location}
          onChangeText={setLocation}
          style={styles.input}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Description</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          multiline
          style={[styles.input, styles.textArea]}
        />
      </View>

      {/* Use your existing date picker here */}
      <View style={styles.section}>
        <Text style={styles.label}>Installed on</Text>

        <TouchableOpacity onPress={() => setShowPicker(true)}>
          <TextInput
            value={installedOn}
            placeholder="Select installation date"
            editable={false}
            pointerEvents="none"
            style={styles.input}
          />
        </TouchableOpacity>

        {showPicker && Platform.OS === "android" && (
          <DateTimePicker
            value={installedOn ? new Date(installedOn) : new Date()}
            mode="date"
            display="calendar"
            onChange={(event, selectedDate) => {
              setShowPicker(false);
              if (selectedDate) {
                setInstalledOn(selectedDate.toISOString().split("T")[0]);
              }
            }}
          />
        )}
      </View>

      {showPicker && Platform.OS === "ios" && (
        <View style={styles.pickerOverlay}>
          {/* Backdrop */}
          <TouchableWithoutFeedback onPress={() => setShowPicker(false)}>
            <View style={styles.backdrop} />
          </TouchableWithoutFeedback>

          {/* Bottom sheet */}
          <View style={styles.pickerSheet}>
            <View style={styles.pickerHeader}>
              <TouchableOpacity onPress={() => setShowPicker(false)}>
                <Text style={styles.doneText}>Done</Text>
              </TouchableOpacity>
            </View>

            <DateTimePicker
              value={installedOn ? new Date(installedOn) : new Date()}
              mode="date"
              display="spinner"
              onChange={(_, date) => {
                if (date) {
                  setInstalledOn(date.toISOString().split("T")[0]);
                }
              }}
            />
          </View>
        </View>
      )}

      <View
        style={[
          styles.section,
          {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          },
        ]}
      >
        <Text style={styles.label}>Is a chattel?</Text>
        <Switch value={isChattel} onValueChange={setIsChattel} />
      </View>

      <View
        style={[
          styles.section,
          {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          },
        ]}
      >
        <Text style={styles.label}>Is an electrical appliance?</Text>
        <Switch value={isElectric} onValueChange={setIsElectric} />
      </View>

      <View
        style={[
          styles.section,
          {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          },
        ]}
      >
        <Text style={styles.label}>Is a gas appliance?</Text>
        <Switch value={isGas} onValueChange={setIsGas} />
      </View>

      <View
        style={[
          styles.section,
          {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          },
        ]}
      >
        <Text style={styles.label}>Has been removed from the property</Text>
        <Switch value={isRemoved} onValueChange={setIsRemoved} />
      </View>

      {/* Save Button */}
      <Pressable
        onPress={handleSave}
        disabled={saving}
        style={styles.saveButton}
      >
        <Text style={styles.saveText}>Save asset</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = {
  container: {
    padding: 16,
    paddingBottom: 40,
    backgroundColor: "#f9f9f9",
  },

  section: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#555",
    marginBottom: 6,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    backgroundColor: "#fff",
  },

  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },

  saveButton: {
    marginTop: 20,
    backgroundColor: "#2563eb",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  saveText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  pickerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "flex-end",
    zIndex: 100,
  },

  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  pickerSheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingBottom: 20,

    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 10,
  },

  pickerHeader: {
    alignItems: "flex-end",
    padding: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },

  doneText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#007AFF",
  },

  pickerOverlayBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  pickerItem: {
    backgroundColor: "#fff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    width: "100%",
    borderRadius: 8,
    marginVertical: 4,
    alignItems: "left",
  },
};
