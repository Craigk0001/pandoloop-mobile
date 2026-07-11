// import { CameraView, Camera } from "expo-camera";
// import { useEffect, useState } from "react";
// import { View, Text, TouchableOpacity } from "react-native";

// export default function ReturnKeyScreen() {
//   const [hasPermission, setHasPermission] = useState<boolean | null>(null);
//   const [scanned, setScanned] = useState(false);
//   const [keyId, setKeyId] = useState<string | null>(null);

//   useEffect(() => {
//     (async () => {
//       const { status } = await Camera.requestCameraPermissionsAsync();
//       setHasPermission(status === "granted");
//     })();
//   }, []);

//   if (hasPermission === null) {
//     return <Text>Requesting camera permission…</Text>;
//   }

//   if (hasPermission === false) {
//     return <Text>No camera access</Text>;
//   }

//   return (
//     <View style={{ flex: 1 }}>
//       <CameraView
//         style={{ flex: 1 }}
//         barcodeScannerSettings={{
//           barcodeTypes: ["qr"],
//         }}
//         onBarcodeScanned={({ data }) => {
//           if (!scanned) {
//             setScanned(true);
//             setKeyId(data);
//           }
//         }}
//       />

//       {/* Bottom sheet */}
//       <View
//         style={{
//           position: "absolute",
//           bottom: 0,
//           left: 0,
//           right: 0,
//           backgroundColor: "#fff",
//           padding: 16,
//           borderTopLeftRadius: 16,
//           borderTopRightRadius: 16,
//         }}
//       >
//         {keyId ? (
//           <>
//             <Text style={{ fontSize: 18, fontWeight: "600" }}>
//               Key Detected
//             </Text>
//             <Text style={{ marginTop: 6, color: "#666" }}>
//               ID: {keyId}
//             </Text>

//             <TouchableOpacity
//               style={{
//                 marginTop: 12,
//                 padding: 14,
//                 borderRadius: 8,
//                 backgroundColor: "#4CAF50",
//               }}
//             >
//               <Text
//                 style={{
//                   color: "#fff",
//                   textAlign: "center",
//                   fontWeight: "600",
//                 }}
//               >
//                 Sign In Key
//               </Text>
//             </TouchableOpacity>
//           </>
//         ) : (
//           <Text style={{ textAlign: "center", color: "#666" }}>
//             Scan the key QR code
//           </Text>
//         )}

//         {scanned && (
//           <TouchableOpacity
//             onPress={() => {
//               setScanned(false);
//               setKeyId(null);
//             }}
//             style={{ marginTop: 10 }}
//           >
//             <Text style={{ textAlign: "center", color: "#007AFF" }}>
//               Scan another key
//             </Text>
//           </TouchableOpacity>
//         )}
//       </View>
//     </View>
//   );
// }

import { RootState } from "@/store";
import { apiFetch } from "@/utils/apiClient";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import NfcManager, { Ndef, NfcTech } from "react-native-nfc-manager";
import { useSelector } from "react-redux";

export default function KeySignInScreen() {
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [signedOutKeys, setSignedOutKeys] = useState([]);
  const signedOutKeysRef = useRef([]);
  const filteredKeysRef = useRef([]);
  const selectedKeysRef = useRef([]);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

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

  const filteredKeys = useMemo(() => {
    return signedOutKeys.filter((k) =>
      `${k.key_tag} ${k.property_address}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
  }, [signedOutKeys, search]);

  useEffect(() => {
    signedOutKeysRef.current = signedOutKeys;
  }, [signedOutKeys]);

  useEffect(() => {
    filteredKeysRef.current = filteredKeys;
  }, [filteredKeys]);

  useEffect(() => {
    selectedKeysRef.current = selectedKeys;
  }, [selectedKeys]);

  const selectedClient = useSelector(
    (s: RootState) => s.account.selectedClient,
  );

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
        // setFilteredKeys(data);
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

  // useEffect(() => {
  //   const filtered = signedOutKeys.filter((k) =>
  //     `${k.key_tag} ${k.property_address}`
  //       .toLowerCase()
  //       .includes(search.toLowerCase()),
  //   );
  //   // setFilteredKeys(filtered);
  // }, [search]);

  useFocusEffect(
    useCallback(() => {
      scanningRef.current = true;
      startNFCScanning();

      return () => {
        console.log("Leaving screen...");
        stopNFCScanning();
      };
    }, []),
  );

  const handleAddKey = (keyId) => {
    console.log("Key detected:", keyId);
    console.log(keyId.xid);
    const keys = selectedKeysRef.current;
    console.log(keys);
    if (!keys.find((k) => k.xid === keyId.xid)) {
      setSelectedKeys((prev) => [...prev, keyId]);
    }
  };

  const handleRemoveKey = (keyId) => {
    setSelectedKeys((prev) => prev.filter((k) => k.xid !== keyId));
  };

  const startNFCScanning = async () => {
    try {
      const supported = await NfcManager.isSupported();
      if (!supported) {
        setNfcStatus("error");
        return;
      }

      const enabled = await NfcManager.isEnabled();
      if (!enabled) {
        setNfcStatus("error");
        return;
      }

      await NfcManager.start();
      setNfcStatus("waiting");

      scanLoop();
    } catch (e) {
      console.warn(e);
      setNfcStatus("error");
    }
  };

  const scanningRef = useRef(false);
  const scanLoop = async () => {
    while (scanningRef.current) {
      try {
        setNfcStatus("waiting");

        await NfcManager.requestTechnology([
          NfcTech.Ndef,
          NfcTech.NfcA,
          NfcTech.NfcB,
          NfcTech.IsoDep,
          NfcTech.MifareUltralight,
        ]);

        setNfcStatus("scanning");

        const tag = await NfcManager.getTag();

        if (tag?.id) {
          handleRFIDScan(tag);
        }

        // prevent duplicate rapid scans
        await new Promise((resolve) => setTimeout(resolve, 800));
      } catch (err) {
        console.warn("Scan error", err);
      } finally {
        try {
          await NfcManager.cancelTechnologyRequest();
        } catch {}
      }
    }
  };

  const stopNFCScanning = async () => {
    console.log("stopNFCScanning");
    scanningRef.current = false;
    console.log("Scanning const should be off now.");
    try {
      console.log("Pre cancelTechnologyRequest");
      await NfcManager.cancelTechnologyRequest();
      console.log("Post cancelTechnologyRequest");
    } catch (err) {
      console.warn("Cancellation error: ", err);
    }

    setNfcStatus("idle");
  };

  const handleRFIDScan = async (tag) => {
    console.log("FULL TAG OBJECT:", tag);
    try {
      console.log("Tech types:", tag.techTypes);

      const keyId = tag.id;

      if (!keyId) {
        console.log("Tag has no ID");
        return;
      }

      console.log("Tag detected:", keyId);

      if (tag?.ndefMessage) {
        console.log("Read message:", tag?.ndefMessage);
        const text = Ndef.text.decodePayload(tag.ndefMessage[0].payload);
        console.log("Read value:", text);
        if (text.startsWith("pandoloop://rfid/")) {
          const app_assigned_id = text.replace("pandoloop://rfid/", "");
          console.log(app_assigned_id);
          console.log(signedOutKeys);
          console.log(filteredKeys);

          const keys = signedOutKeysRef.current;
          console.log(keys);

          const foundObject = keys.find(
            (item) => item.app_assigned_id == app_assigned_id,
          );

          // const foundObject = signedOutKeys.find(
          //   (item) => item.app_assigned_id == app_assigned_id,
          // );
          console.log(foundObject);
          console.log(foundObject.xid);
          if (foundObject) {
            handleAddKey(foundObject);
          } else {
            console.log("Key not found in signed out keys.");
          }
        } else {
          console.log("RFID tag does not match the Pando Loop format.");
        }
      }
    } catch (ex) {
      console.warn("NFC error", ex);
    } finally {
      console.log("Scan done");
    }
  };

  const handleBarCodeScanned = ({ data }) => {
    handleAddKey(data);
  };

  return (
    <TouchableWithoutFeedback
      onPress={() => {
        setIsDropdownOpen(false);
        Keyboard.dismiss();
      }}
    >
      <View style={{ flex: 1, padding: 16 }}>
        {/* RFID Indicator */}
        <View style={{ position: "absolute", top: 16, right: 16 }}>
          <Text style={{ color: nfcStatus === "waiting" ? "green" : "gray" }}>
            ● {nfcStatus === "waiting" ? "RFID ready" : "RFID idle"}
          </Text>
        </View>

        {/* Dropdown Toggle */}
        <TouchableOpacity
          onPress={() => setIsDropdownOpen((prev) => !prev)}
          style={{
            borderWidth: 1,
            padding: 8,
            borderRadius: 8,
            marginTop: 20,
            marginBottom: 10,
            backgroundColor: "#fafafa",
          }}
        >
          <Text>{isDropdownOpen ? "Close key list ▲" : "Select keys ▼"}</Text>
        </TouchableOpacity>

        {/* Dropdown Content */}
        {isDropdownOpen && (
          <TouchableWithoutFeedback onPress={() => {}}>
            <View
              style={{
                position: "absolute",
                top: 36,
                left: 16,
                right: 16,
                backgroundColor: "white",
                borderRadius: 8,
                elevation: 5,
                zIndex: 1000,
                maxHeight: 300,
              }}
            >
              {/* Search */}
              <TextInput
                placeholder="Search key number..."
                value={search}
                onChangeText={setSearch}
                style={{
                  borderWidth: 1,
                  padding: 8,
                  marginBottom: 10,
                  borderRadius: 6,
                }}
              />

              {/* List */}
              <FlatList
                data={filteredKeys}
                keyExtractor={(item) => item.xid}
                keyboardShouldPersistTaps="handled"
                style={{ maxHeight: 250 }}
                renderItem={({ item }) => {
                  const isSelected = selectedKeys.some(
                    (k) => k.xid === item.xid,
                  );

                  return (
                    <TouchableOpacity
                      onPress={() => handleAddKey(item)}
                      // disabled={isSelected}
                      style={{
                        padding: 10,
                        backgroundColor: isSelected ? "#ddd" : "#fff",
                      }}
                    >
                      <Text style={{ fontWeight: "600" }}>{item.key_tag}</Text>
                      <Text style={{ fontSize: 12, color: "#666" }}>
                        {item.property_address}
                      </Text>
                    </TouchableOpacity>
                  );
                }}
              />
            </View>
          </TouchableWithoutFeedback>
        )}

        {/* Selected Keys */}
        <Text style={{ fontWeight: "bold", marginBottom: 8 }}>
          Selected Keys
        </Text>

        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            marginBottom: 16,
          }}
        >
          {selectedKeys.map((key) => (
            <View
              key={key.xid}
              style={{
                backgroundColor: "#f5f5f5",
                padding: 10,
                borderRadius: 10,
                borderColor: "#d6d6d6",
                borderWidth: 1,
                marginBottom: 8,
                width: "100%",
              }}
            >
              <Text style={{ fontWeight: "600" }}>{key.key_tag}</Text>
              <Text style={{ fontSize: 12, color: "#666" }}>
                {key.property_address}
              </Text>

              <TouchableOpacity onPress={() => handleRemoveKey(key.xid)}>
                <Text style={{ color: "red", marginTop: 4 }}>Remove</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* NFC Scan */}
        <Modal
          visible={["scanning", "writing", "success", "error"].includes(
            nfcStatus,
          )}
          transparent
          animationType="fade"
        >
          <View style={styles.nfcOverlay}>
            <View style={styles.nfcCard}>
              <Text style={styles.nfcTitle}>
                {nfcStatus === "waiting" && "Ready to scan"}
                {nfcStatus === "scanning" && "Tag Detected"}
                {nfcStatus === "writing" && "Writing to Tag"}
                {nfcStatus === "success" && "Success"}
                {nfcStatus === "error" && "Something went wrong"}
              </Text>

              <Text style={styles.nfcMessage}>{nfcMessage}</Text>

              {["waiting", "scanning", "writing"].includes(nfcStatus) && (
                <ActivityIndicator
                  size="large"
                  style={{ marginVertical: 10 }}
                />
              )}

              {(nfcStatus === "success" || nfcStatus === "error") && (
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={() => setNfcStatus("idle")}
                >
                  <Text style={styles.primaryButtonText}>Close</Text>
                </TouchableOpacity>
              )}

              {["checking", "waiting", "scanning", "writing"].includes(
                nfcStatus,
              ) && (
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

        {/* Next Button */}
        <TouchableOpacity
          disabled={selectedKeys.length === 0}
          onPress={() =>
            router.push({
              pathname: "return-confirmation",
              params: { selectedKeyIds: selectedKeys.map((k) => k.xid) },
            })
          }
          style={{
            marginTop: "auto",
            backgroundColor: selectedKeys.length ? "#007AFF" : "#ccc",
            padding: 14,
            borderRadius: 8,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "white", fontWeight: "bold" }}>Next</Text>
        </TouchableOpacity>
      </View>
    </TouchableWithoutFeedback>
  );
}

/* ---------- Styles ---------- */
const styles = StyleSheet.create({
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
  cancelText: {
    marginTop: 12,
    color: "#888",
  },
});
