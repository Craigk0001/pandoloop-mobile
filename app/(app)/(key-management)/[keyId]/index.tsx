import EmptyState from "@/components/empty/EmptyState";
import { KeyActionListItem } from "@/components/keyActions/KeyActionListItem";
import { apiFetch, apiRequest } from "@/utils/apiClient";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ImageViewer from "react-native-image-zoom-viewer";
import NfcManager, { Ndef, NfcTech } from "react-native-nfc-manager";

import placeholderPreview from "@/assets/images/landscape-placeholder.png";

export default function KeyOverview() {
  const router = useRouter();
  const { keyId, newAlarmXid, deletedAlarmXid } = useLocalSearchParams();

  const [keyDetails, setKeyDetails] = useState(null);
  const [showFullKey, setShowFullKey] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [filter, setFilter] = useState<"all" | "in" | "out">("all");
  const filteredHistory = history.filter((item) => {
    if (filter === "all") return true;
    if (filter === "in" && item.action === 2) return true;
    if (filter === "out" && item.action === 3) return true;
    return item.action === filter;
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [viewerVisible, setViewerVisible] = useState(false);
  const images = keyDetails?.images || [];

  const [nfcStatus, setNfcStatus] = useState<
    | "idle"
    | "checking"
    | "waiting"
    | "scanning"
    | "writing"
    | "success"
    | "error"
  >("idle");
  const [nfcMessage, setNfcMessage] = useState("");

  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState(false);

  async function fetchKeyDetails() {
    const res = await apiFetch(`/api/v1/key/${keyId}/`);
    if (res.ok) {
      const data = await res.json();
      console.log(data);
      setKeyDetails(data);
      setHistory(data.key_actions ?? []);
    } else {
      console.warn(res);
    }
  }

  useEffect(() => {
    fetchKeyDetails();
  }, [keyId]);

  useFocusEffect(
    useCallback(() => {
      fetchKeyDetails();
      // Optional: return a cleanup function to run when the screen blurs
      return () => console.log("PreviousScreen blurred");
    }, []), // The empty dependency array ensures the effect is set up once
  );

  const handleKeyTagReveal = async () => {
    try {
      if (showFullKey == false) {
        setShowFullKey(true);
        const res = await apiRequest(`/api/v1/key/${keyId}/reveal-tag/`, "GET");
        console.log(res);
        // Update locally
        setKeyDetails({ ...keyDetails, full_key_tag: res.full_key_tag });
      } else {
        setShowFullKey(false);
      }
    } catch (err) {
      console.log(err);
    }
  };

  async function handlePickImage() {
    Alert.alert("Upload Photo", "Choose an option", [
      {
        text: "Take Photo",
        onPress: openCamera,
      },
      {
        text: "Choose from Library",
        onPress: openLibrary,
      },
      {
        text: "Cancel",
        style: "cancel",
      },
    ]);
  }

  async function openCamera() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
    });

    handleUpload(result);
  }

  async function openLibrary() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
    });

    handleUpload(result);
  }

  async function handleUpload(result: ImagePicker.ImagePickerResult) {
    if (result.canceled) return;

    const asset = result.assets[0];

    const formData = new FormData();
    formData.append("file", {
      uri: asset.uri,
      name: asset.fileName || `photo_${Date.now()}.jpg`,
      // type: asset.type,
      type: asset.mimeType || "image/jpeg",
    } as any);
    console.log(keyId);
    console.log(asset.fileName);
    console.log(asset.type);
    formData.append("key_instance_xid", keyId);

    try {
      const res = await apiFetch(`/api/v1/key/${keyId}/upload-photo/`, {
        method: "POST",
        body: formData,
        // headers: {
        //   "Content-Type": "multipart/form-data",
        // },
      });

      if (res.ok) {
        console.log(res);
        const new_image = await res.json();
        console.log("new_image");
        console.log(new_image);
        setKeyDetails((prev) => ({
          ...prev,
          images: [new_image, ...(prev.images || [])],
        }));
      } else {
        console.warn(res);
      }
    } catch (err) {
      console.log(err);
    }
  }

  const handleDeleteConfirmation = async (xid) => {
    Alert.alert("Delete image?", "This image will be removed.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => handleDelete(xid),
      },
    ]);
  };

  const handleDelete = async (xid) => {
    try {
      console.log(keyId);
      console.log(xid);
      const res = await apiRequest(
        `/api/v1/key/${keyId}/remove-photo/${xid}/`,
        "DELETE",
      );

      console.log(res);

      if (res.ok) {
        console.log("res success");
        // Remove locally
        setKeyDetails((prev) => ({
          ...prev,
          images: prev.images.filter((img) => img.xid !== xid),
        }));
        setViewerVisible(false);
      } else {
        console.log("Bad response.");
        console.warn(res);
      }
    } catch (err) {
      console.log("Caught error.");
      console.warn(err);
    }
  };

  async function writeToTag() {
    try {
      setNfcStatus("checking");
      setNfcMessage("Checking NFC support...");
      const supported = await NfcManager.isSupported();
      console.log("RFID supported: ", supported);
      if (!supported) {
        console.log("NFC not supported on this device");
        setNfcStatus("error");
        setNfcMessage("NFC not supported on this device");
        return;
      }

      const enabled = await NfcManager.isEnabled();
      console.log("RFID enabled in phone permissions: ", enabled);
      if (!enabled) {
        setNfcStatus("error");
        setNfcMessage("NFC is disabled. Please enable it.");
        Alert.alert("NFC is disabled", "Please enable NFC in settings.");
        return;
      }

      setNfcStatus("waiting");
      setNfcMessage("Hold your phone near the RFID tag...");

      // Ask backend for xid
      const res = await apiFetch(`/api/v1/key/${keyId}/provision-rfid/`, {
        method: "POST",
      });

      console.log(res);

      const data = await res.json();
      const app_assigned_id = data.app_assigned_id;

      console.log(app_assigned_id);

      if (!app_assigned_id) throw new Error("No app assigned id returned");

      const tech = await NfcManager.requestTechnology([
        NfcTech.Ndef,
        NfcTech.NdefFormatable,
      ]);

      console.log("Tech:", tech);
      setNfcStatus("scanning");
      setNfcMessage("Tag detected. Reading...");

      let hardware_uid = "";
      const tag = await NfcManager.getTag();
      if (tag) {
        hardware_uid = tag.id;
        console.log("Tag details:", tag);
        console.log("Tag hardware ID:", hardware_uid);
        console.log("Tech types:", tag.techTypes);
        console.log("NDEF message:", tag.ndefMessage);
        console.log("maxSize:", tag.maxSize, "kB");
        console.log("is writable", tag.isWritable);
      }

      setNfcStatus("writing");
      setNfcMessage("Writing to tag...");

      const bytes = Ndef.encodeMessage([Ndef.uriRecord(app_assigned_id)]);
      console.log(bytes);

      if (bytes) {
        if (tech === NfcTech.Ndef) {
          await NfcManager.ndefHandler.writeNdefMessage(bytes);
          console.log("Successfully updated existing NDEF tag.");
        } else if (tech === NfcTech.NdefFormatable) {
          // Use this ONLY if the tag is brand new/blank
          await NfcManager.ndefFormatableHandlerAndroid.formatNdef(bytes);
          console.log("Successfully formatted and wrote to blank tag.");
        }
      }

      setNfcMessage("Confirming with server...");

      // Confirm success
      const confirmation_res = await apiRequest(
        `/api/v1/key/${keyId}/confirm-rfid/`,
        "POST",
        {
          app_assigned_id: app_assigned_id,
          hardware_uid: hardware_uid,
        },
      );

      console.log(confirmation_res);

      const confirmation_data = await confirmation_res;
      if (confirmation_data.status) {
        console.log(confirmation_data.status);
        // Remove locally
        setKeyDetails({ ...keyDetails, rfid_tag: confirmation_data.rfid_tag });
        setNfcStatus("success");
        setNfcMessage("RFID linked successfully!");
      } else {
        throw new Error(confirmation_res.error);
      }
    } catch (e) {
      console.warn("RFID error:", e);
      setNfcStatus("error");
      setNfcMessage(e.message || "Something went wrong");
    } finally {
      NfcManager.cancelTechnologyRequest();
    }
  }

  const handleDisconnectTag = async () => {
    console.log(keyDetails.rfid_tag.xid);
    try {
      const confirmation_res = await apiRequest(
        `/api/v1/key/${keyId}/disconnect-rfid/`,
        "PATCH",
        {
          xid: keyDetails.rfid_tag.xid,
        },
      );

      console.log(confirmation_res);

      // Remove locally
      setKeyDetails({ ...keyDetails, rfid_tag: null });

      setShowDisconnectConfirm(false);
    } catch (err) {
      console.log(err);
    }
  };

  if (!keyDetails)
    return <ActivityIndicator size="large" style={{ marginTop: 20 }} />;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View style={styles.imageWrapper}>
        <FlatList
          data={images.length ? images : [{ placeholder: true }]}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => index.toString()}
          onMomentumScrollEnd={(e) => {
            const index = Math.round(
              e.nativeEvent.contentOffset.x / Dimensions.get("window").width,
            );
            setSelectedIndex(index);
          }}
          renderItem={({ item, index }) => (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                if (!item.placeholder) {
                  setSelectedIndex(index);
                  setViewerVisible(true);
                }
              }}
            >
              <Image
                source={
                  item.placeholder
                    ? placeholderPreview
                    : { uri: item.preview_url }
                }
                style={styles.image}
              />
            </TouchableOpacity>
          )}
        />

        <Modal visible={viewerVisible} transparent={true}>
          <ImageViewer
            imageUrls={images.map((img) => ({
              url: img.preview_url,
            }))}
            index={selectedIndex}
            enableSwipeDown
            onSwipeDown={() => setViewerVisible(false)}
            onChange={(index) => setSelectedIndex(index)}
            renderHeader={() => (
              <View style={styles.fullscreenContainer}>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPressIn={() => setViewerVisible(false)}
                >
                  <Text style={{ color: "#fff", fontSize: 18 }}>Close</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() =>
                    handleDeleteConfirmation(images[selectedIndex].xid)
                  }
                >
                  <Text style={{ color: "#fff", fontSize: 18 }}>Delete</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        </Modal>

        <TouchableOpacity style={styles.imageOverlay} onPress={handlePickImage}>
          <Text style={styles.imageActionText}>Add photo</Text>
        </TouchableOpacity>

        <View style={styles.dots}>
          {images.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === selectedIndex && styles.activeDot]}
            />
          ))}
        </View>
      </View>

      {/* Tag details */}
      <View style={styles.card}>
        <TouchableOpacity onPress={handleKeyTagReveal}>
          {showFullKey ? (
            <Text style={styles.keyNumberText}>
              {keyDetails.full_key_tag ? (
                keyDetails.full_key_tag
              ) : (
                <ActivityIndicator size="large" style={{ marginTop: 20 }} />
              )}
            </Text>
          ) : (
            <Text style={styles.keyNumberText}>
              {keyDetails.masked_key_tag}
            </Text>
          )}
          <Text style={styles.revealText}>
            {showFullKey ? "Tap to hide" : "Tap to reveal"}
          </Text>
        </TouchableOpacity>
        <Text style={styles.propertyText}>{keyDetails.property_instance}</Text>
      </View>

      {/* Current session */}
      {keyDetails.signed_out_to && (
        <View style={[styles.card, styles.signedOutCard]}>
          <SectionHeader title="Signed out" />
          <Text>
            Key signed out to {keyDetails?.signed_out_to?.name} [
            {keyDetails?.signed_out_to?.type}]
          </Text>
          <Text>{keyDetails.since_action} ago</Text>
        </View>
      )}

      {/* RFID tag */}
      <View style={styles.card}>
        <SectionHeader title="RFID tag" />

        {keyDetails.rfid_tag ? (
          <View style={styles.rfidContainer}>
            <View style={styles.rfidHeader}>
              <View style={styles.rfidDot} />
              <Text style={styles.rfidConnectedText}>Tag connected</Text>
            </View>

            <Text style={styles.rfidMeta}>
              UID: {keyDetails.rfid_tag.hardware_uid}
            </Text>
            <Text style={styles.rfidMeta}>
              Linked {keyDetails.rfid_tag.assigned_since} ago
            </Text>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => setShowDisconnectConfirm(true)}
            >
              <Text style={styles.secondaryButtonText}>Disconnect tag</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={{ marginBottom: 10 }}>No RFID tag linked</Text>

            <TouchableOpacity style={styles.primaryButton} onPress={writeToTag}>
              <Text style={styles.primaryButtonText}>Link RFID tag</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <Modal visible={showDisconnectConfirm} transparent animationType="fade">
        <View style={styles.nfcOverlay}>
          <View style={styles.nfcCard}>
            <Text style={styles.nfcTitle}>Disconnect RFID tag?</Text>

            <Text style={styles.nfcMessage}>
              This will unlink the tag from this key. The physical tag will not
              be erased.
            </Text>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleDisconnectTag}
            >
              <Text style={styles.primaryButtonText}>Confirm disconnect</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowDisconnectConfirm(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={nfcStatus !== "idle"} transparent animationType="fade">
        <View style={styles.nfcOverlay}>
          <View style={styles.nfcCard}>
            <Text style={styles.nfcTitle}>
              {nfcStatus === "waiting" && "Ready to Scan"}
              {nfcStatus === "scanning" && "Tag Detected"}
              {nfcStatus === "writing" && "Writing to Tag"}
              {nfcStatus === "success" && "Success"}
              {nfcStatus === "error" && "Something went wrong"}
            </Text>

            <Text style={styles.nfcMessage}>{nfcMessage}</Text>

            {["waiting", "scanning", "writing"].includes(nfcStatus) && (
              <ActivityIndicator size="large" style={{ marginVertical: 10 }} />
            )}

            {(nfcStatus === "success" || nfcStatus === "error") && (
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => setNfcStatus("idle")}
              >
                <Text style={styles.primaryButtonText}>Close</Text>
              </TouchableOpacity>
            )}

            {["waiting", "scanning", "writing"].includes(nfcStatus) && (
              <TouchableOpacity
                onPress={() => {
                  NfcManager.cancelTechnologyRequest();
                  setNfcStatus("idle");
                }}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

      {/* Hot Notes */}
      <View style={styles.card}>
        <SectionHeader
          title="Hot notes"
          action="Edit"
          onPress={() =>
            router.push({
              pathname: `/${keyId}/edit-notes`,
              params: {
                internal: keyDetails.internal_notes,
                external: keyDetails.external_notes,
              },
            })
          }
        />

        <NoteBlock title="Internal note" note={keyDetails.internal_notes} />
        <NoteBlock title="External notes" note={keyDetails.external_notes} />
      </View>

      {/* Assets / Chattels */}
      <View style={styles.card}>
        <SectionHeader title={`History (${history.length})`} />

        <View style={styles.filterRow}>
          {["all", "in", "out"].map((f) => (
            <TouchableOpacity key={f} onPress={() => setFilter(f as any)}>
              <Text
                style={[
                  styles.filterButton,
                  filter === f && styles.filterActive,
                ]}
              >
                {f.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {history.length === 0 ? (
          <EmptyState text="No history recorded for this key" />
        ) : (
          filteredHistory.map((key_action) => (
            <KeyActionListItem key={key_action.xid} key_action={key_action} />
          ))
        )}
      </View>
    </ScrollView>
  );
}

/* ---------- Reusable UI blocks ---------- */

function SectionHeader({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && (
        <TouchableOpacity onPress={onPress}>
          <Text style={styles.sectionAction}>{action}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function NoteBlock({ title, note }: { title: string; note?: string }) {
  return (
    <View style={styles.noteBlock}>
      <Text style={styles.noteTitle}>{title}</Text>
      <Text style={styles.noteText}>{note || "—"}</Text>
    </View>
  );
}

/* ---------- Styles ---------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },

  imageWrapper: {
    height: 200,
    backgroundColor: "#ddd",
  },
  // image: {
  //   width: "100%",
  //   height: "100%",
  // },
  imageOverlay: {
    position: "absolute",
    bottom: 12,
    right: 12,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  imageActionText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },

  image: {
    width: Dimensions.get("window").width,
    height: 200,
  },

  dots: {
    position: "absolute",
    bottom: 10,
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.4)",
    marginHorizontal: 4,
  },

  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#fff",
  },

  fullscreenContainer: {
    flex: 1,
    color: "red",
    zIndex: 999,
  },

  fullscreenImage: {
    width: Dimensions.get("window").width,
    height: "100%",
  },

  closeButton: {
    position: "absolute",
    top: 50,
    right: 20,
  },

  deleteButton: {
    position: "absolute",
    top: 50,
    left: 20,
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

  signedOutCard: {
    backgroundColor: "#ffe9e9",
    borderColor: "#ffb3b3",
    borderWidth: 1,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  sectionAction: {
    color: "#007bff",
    fontWeight: "500",
  },

  noteBlock: {
    marginBottom: 12,
    padding: 10,
    backgroundColor: "#fff6e5",
    borderRadius: 8,
  },
  noteTitle: {
    fontWeight: "600",
    marginBottom: 4,
  },
  noteText: {
    color: "#333",
  },

  primaryButton: {
    backgroundColor: "#007bff",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
  },

  primaryButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },

  filterButton: {
    marginRight: 12,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: "#eee",
    fontSize: 12,
    fontWeight: "500",
  },

  filterActive: {
    backgroundColor: "#007bff",
    color: "#fff",
  },

  filterRow: {
    flexDirection: "row",
    marginBottom: 10,
  },

  nfcOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)", // softer dim
    justifyContent: "center",
    alignItems: "center",
  },

  nfcCard: {
    width: "82%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },

  nfcTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 8,
  },

  nfcMessage: {
    fontSize: 14,
    textAlign: "center",
    color: "#555",
    marginBottom: 16,
  },

  cancelText: {
    marginTop: 12,
    color: "#888",
  },

  rfidContainer: {
    marginTop: 10,
  },

  rfidHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  rfidDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#4CAF50",
    marginRight: 8,
  },

  rfidConnectedText: {
    fontWeight: "600",
    color: "#4CAF50",
  },

  rfidMeta: {
    fontSize: 13,
    color: "#555",
    marginBottom: 4,
  },

  secondaryButton: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
  },

  secondaryButtonText: {
    color: "#333",
    fontWeight: "500",
  },
});

//// Learnings

// The data transfer
// NDEF (NFC Data Exchange Format) is a standardized, lightweight binary
// format used to store and exchange information between NFC-enabled devices
// and tags, such as URLs, plain text, or contact cards.

// MIFARE Application Directory (MAD): A pre-NDEF system used mainly in legacy NXP MIFARE Classic
// cards to organize data into sectors and blocks, often used in public transport or access control.

// The tech
// NfcA (also known as NFC-A) is a specific technology standard for Near Field Communication (NFC)
// that defines how an NFC device—like a smartphone—communicates with passive tags or other
// devices at a distance of a few centimeters. It is a subset of the broader High-Frequency (HF)
// RFID technology and is technically defined as ISO/IEC 14443-3 Type A.
// It operates at 13.56 MHz, which is the same frequency used by High-Frequency (HF) RFID
// and all NFC technologies.
// It is based on the ISO 14443-A standard, which defines the physical, electrical, and data
// communication rules for proximity cards and smart cards.

// NfcB (ISO 14443 Type B): Another standard often used in government IDs and some transit cards.

// NfcF (FeliCa): Commonly used in Japan and in specialized public transit systems.

// NfcV (ISO 15693): Used for slightly longer-range reading.
