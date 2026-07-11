import { apiFetch } from "@/utils/apiClient";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

export default function AddAlarmScreen() {
  const { propertyId } = useLocalSearchParams();

  const [alarmTypes, setAlarmTypes] = useState<any[]>([]);
  const [alarmTypeXid, setAlarmTypeXid] = useState<string | null>(null);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [expiryDate, setExpiryDate] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [showTypePicker, setShowTypePicker] = useState(false);

  useEffect(() => {
    async function fetchAlarmTypes() {
      const res = await apiFetch("/api/v1/property/alarm-type/");
      console.log("fetchAlarmTypes data");
      console.log(res);
      if (!res.ok) return;
      const data = await res.json();
      console.log(data);
      setAlarmTypes(data);
    }

    fetchAlarmTypes();
  }, []);

  const handleSave = async () => {
    if (!alarmTypeXid || !location || !expiryDate) {
      Alert.alert("Missing info", "Please complete all required fields");
      return;
    }

    setSaving(true);

    try {
      const res = await apiFetch(`/api/v1/property/${propertyId}/alarm/`, {
        method: "POST",
        body: JSON.stringify({
          alarm_type_xid: alarmTypeXid,
          location,
          description,
          expiry_date: expiryDate,
        }),
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) throw new Error("Failed to create alarm");

      const data = await res.json();

      router.replace({
        pathname: `/${propertyId}`, // go back to property overview
        params: { propertyId, newAlarmXid: data.xid }, // <-- pass the new alarm
      });
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Alarm Type Picker – see below */}
      <View style={styles.section}>
        <Text style={styles.label}>Alarm Type *</Text>
        <Pressable style={styles.input} onPress={() => setShowTypePicker(true)}>
          <Text>
            {alarmTypeXid
              ? alarmTypes.find((a) => a.xid === alarmTypeXid)?.name
              : "Select alarm type"}
          </Text>
        </Pressable>

        {showTypePicker && (
          <Modal transparent animationType="fade">
            <View style={styles.typePickerOverlay}>
              {/* Dimmed backdrop */}
              <Pressable
                style={styles.pickerOverlayBackground}
                onPress={() => setShowTypePicker(false)}
              />

              {/* Picker container */}
              <View style={styles.typePickerContainer}>
                <FlatList
                  data={alarmTypes}
                  keyExtractor={(item) => item.xid}
                  renderItem={({ item }) => (
                    <Pressable
                      style={styles.pickerItem}
                      onPress={() => {
                        setAlarmTypeXid(item.xid);
                        setShowTypePicker(false);
                      }}
                    >
                      <Text>{item.name}</Text>
                    </Pressable>
                  )}
                />
              </View>
            </View>
          </Modal>
        )}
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
        <Text style={styles.label}>Expiry Date *</Text>

        <TouchableOpacity onPress={() => setShowPicker(true)}>
          <TextInput
            value={expiryDate}
            placeholder="Select expiry date"
            editable={false}
            pointerEvents="none"
            style={styles.input}
          />
        </TouchableOpacity>

        {showPicker && Platform.OS === "android" && (
          <DateTimePicker
            value={expiryDate ? new Date(expiryDate) : new Date()}
            mode="date"
            display="calendar"
            onChange={(event, selectedDate) => {
              setShowPicker(false);
              if (selectedDate) {
                setExpiryDate(selectedDate.toISOString().split("T")[0]);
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
              value={expiryDate ? new Date(expiryDate) : new Date()}
              mode="date"
              display="spinner"
              onChange={(_, date) => {
                if (date) {
                  setExpiryDate(date.toISOString().split("T")[0]);
                }
              }}
            />
          </View>
        </View>
      )}

      {/* Save Button */}
      <Pressable
        onPress={handleSave}
        disabled={saving}
        style={styles.saveButton}
      >
        <Text style={styles.saveText}>Save Alarm</Text>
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

  typePickerOverlay: {
    flex: 1,
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
  },

  pickerOverlayBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  typePickerContainer: {
    width: "80%",
    maxHeight: "60%",
    backgroundColor: "#fff",
    borderRadius: 12,
    zIndex: 1000,
    elevation: 10, // Android
    shadowColor: "#000", // iOS shadow
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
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
