import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

import { AlarmPhotoCarousel } from "@/components/alarms/AlarmPhotoCarousel";
import { apiFetch } from "@/utils/apiClient";
import DateTimePicker from "@react-native-community/datetimepicker";

export default function AlarmDetailScreen() {
  const { alarmXid, propertyId } = useLocalSearchParams();

  const [alarm, setAlarm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [expiryDate, setExpiryDate] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  // Fetch alarm
  useEffect(() => {
    async function fetchAlarm() {
      try {
        const res = await apiFetch(
          `/api/v1/property/${propertyId}/alarm/${alarmXid}/`,
        );
        if (!res.ok) throw new Error("Failed to fetch alarm");
        const data = await res.json();
        console.log("fetchAlarm data");
        console.log(data);
        setAlarm(data);
        setDescription(data.description || "");
        setLocation(data.location || "");
        setExpiryDate(data.expiry_date || "");
      } catch (err) {
        Alert.alert("Error", err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchAlarm();
  }, [alarmXid]);

  if (loading)
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );

  const onDateChange = (_: any, selectedDate?: Date) => {
    setShowPicker(false);

    if (selectedDate) {
      // Format as YYYY-MM-DD
      const formatted = selectedDate.toISOString().split("T")[0];
      setExpiryDate(formatted);
    }
  };

  // Save updates
  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await apiFetch(
        `/api/v1/property/${propertyId}/alarm/${alarmXid}/`,
        {
          method: "PATCH",
          body: JSON.stringify({
            description,
            location,
            expiry_date: expiryDate,
          }),
          headers: { "Content-Type": "application/json" },
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(JSON.stringify(data));
      setAlarm(data);
      Alert.alert("Success", "Alarm updated");
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddPhoto = async () => {
    // Ask user if they want to take a photo or pick from library
    Alert.alert(
      "Add photo",
      "Choose an option",
      [
        {
          text: "Take photo",
          onPress: async () => {
            const permission =
              await ImagePicker.requestCameraPermissionsAsync();
            if (!permission.granted) {
              Alert.alert("Permission required", "Camera access is required!");
              return;
            }
            const result = await ImagePicker.launchCameraAsync({
              mediaTypes: "images",
              quality: 0.7,
            });
            if (!result.canceled) return uploadImages(result.assets);
          },
        },
        {
          text: "Pick from gallery",
          onPress: async () => {
            const permission =
              await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!permission.granted) {
              Alert.alert(
                "Permission required",
                "Permission to access photos is required!",
              );
              return;
            }
            const result = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: "images",
              allowsMultipleSelection: true,
              quality: 0.7,
            });
            if (!result.canceled) uploadImages(result.assets);
          },
        },
        { text: "Cancel", style: "cancel" },
      ],
      { cancelable: true },
    );
  };

  // Helper function to upload assets
  const uploadImages = async (assets: any[]) => {
    setUploading(true);
    try {
      const formData = new FormData();
      assets.forEach((asset, i) => {
        formData.append("file", {
          uri: asset.uri,
          name: asset.fileName || `photo_${i}.jpg`,
          type: asset.type || "image/jpeg",
        } as any);
      });

      const res = await apiFetch(
        `/api/v1/property/${propertyId}/alarm/${alarmXid}/file/`,
        {
          method: "POST",
          body: formData,
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      const data = await res.json();
      console.log("uploadImages data");
      console.log(data);
      if (!res.ok) throw new Error(JSON.stringify(data));

      // Update alarm files locally
      setAlarm((prev) => ({ ...prev, files: data.files }));
    } catch (err: any) {
      Alert.alert("Upload Error", err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAlarm = () => {
    Alert.alert(
      "Delete alarm",
      "Are you sure you want to delete this alarm? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: confirmDeleteAlarm,
        },
      ],
    );
  };

  const confirmDeleteAlarm = async () => {
    try {
      const res = await apiFetch(
        `/api/v1/property/${propertyId}/alarm/${alarmXid}/`,
        { method: "DELETE" },
      );

      if (!res.ok) {
        throw new Error("Failed to delete alarm");
      }

      // Go back and trigger refresh
      router.replace({
        pathname: `/(app)/(property-management)/[propertyId]`,
        params: {
          propertyId,
          deletedAlarmXid: alarmXid,
        },
      });
    } catch (err) {
      Alert.alert("Error", "Failed to delete alarm");
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Photo carousel */}
        <AlarmPhotoCarousel
          files={alarm.files}
          onDelete={async (fileXid) => {
            try {
              await apiFetch(
                `/api/v1/property/${propertyId}/alarm/${alarmXid}/file/${fileXid}/`,
                { method: "DELETE" },
              );
              setAlarm((prev) => ({
                ...prev,
                files: prev.files.filter((f) => f.xid !== fileXid),
              }));
            } catch (err) {
              Alert.alert("Error", "Failed to delete image");
            }
          }}
        />

        {/* Add photo button */}
        <View style={{ paddingHorizontal: 16, marginVertical: 12 }}>
          <Button
            title={uploading ? "Uploading..." : "Add photo"}
            onPress={handleAddPhoto}
            disabled={uploading}
          />
        </View>

        {/* Alarm type + location */}
        <View style={styles.section}>
          <Text style={styles.title}>{alarm.alarm_type.name}</Text>
          <Text style={styles.location}>{alarm.location}</Text>
        </View>

        {/* Editable Description */}
        <View style={styles.section}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Enter description"
            multiline
            style={styles.input}
          />
        </View>

        {/* Editable Location */}
        <View style={styles.section}>
          <Text style={styles.label}>Location</Text>
          <TextInput
            value={location}
            onChangeText={setLocation}
            placeholder="Enter location"
            style={styles.input}
          />
        </View>

        {/* Editable Expiry Date */}
        <View style={styles.section}>
          <Text style={styles.label}>Expiry Date</Text>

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

        {/* Expiry & Compliance Info */}
        <View style={styles.section}>
          <Text style={styles.label}>Expiry Status</Text>
          <Text style={alarm.is_expired ? styles.expired : styles.value}>
            {alarm.is_expired
              ? "Expired"
              : `Expires in ${alarm.days_until_expiry} days`}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Compliance</Text>
          <Text
            style={
              alarm.alarm_type.is_compliant
                ? styles.compliant
                : styles.nonCompliant
            }
          >
            {alarm.alarm_type.is_compliant ? "Compliant" : "Non-compliant"}
          </Text>
        </View>

        {/* Save Button */}
        <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
          <Pressable
            onPress={handleSave}
            disabled={saving}
            style={{
              backgroundColor: "#e2e4feff",
              paddingVertical: 14,
              borderRadius: 5,
              alignItems: "center",
            }}
          >
            <Text
              style={{ color: "#1c26b9ff", fontWeight: "600", fontSize: 16 }}
            >
              {saving ? "Saving..." : "Save"}
            </Text>
          </Pressable>
        </View>

        <View style={{ paddingHorizontal: 16, marginTop: 24 }}>
          <Pressable
            onPress={handleDeleteAlarm}
            style={{
              backgroundColor: "#fee2e2",
              paddingVertical: 14,
              borderRadius: 5,
              alignItems: "center",
            }}
          >
            <Text style={{ color: "#b91c1c", fontWeight: "600", fontSize: 16 }}>
              Delete alarm
            </Text>
          </Pressable>
        </View>
      </ScrollView>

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
    </View>
  );
}

// ---------- Styles ----------
const styles = {
  section: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    backgroundColor: "#fff",
  },

  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
    color: "#111",
  },

  location: {
    fontSize: 14,
    color: "#555",
  },

  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#777",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 10,
    borderRadius: 8,
    fontSize: 14,
    backgroundColor: "#f9f9f9",
    color: "#111",
  },

  value: {
    fontSize: 14,
    color: "#222",
  },

  expired: {
    color: "#dc2626",
    fontWeight: "600",
  },

  compliant: {
    color: "#047857",
    fontWeight: "600",
  },

  nonCompliant: {
    color: "#b45309",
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
};
