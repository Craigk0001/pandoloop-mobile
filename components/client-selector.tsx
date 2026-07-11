import { RootState } from "@/store";
import { selectClient } from "@/store/accountSlice";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";

export default function ClientSelector() {
  const dispatch = useDispatch();

  const clients = useSelector((s: RootState) => s.account.clients ?? []);
  const selected = useSelector((s: RootState) => s.account.selectedClient);

  const [open, setOpen] = useState(false);

  return (
    <View style={styles.wrapper}>
      {/* CURRENT SELECTION BUTTON */}
      <Pressable
        onPress={() => setOpen(true)}
        style={styles.selectorButton}
      >
        <Text style={styles.selectorLabel}>
          {selected ? selected.name : "Select client"}
        </Text>
      </Pressable>

      {/* MODAL SELECTOR LIST */}
      <Modal
        visible={open}
        animationType="slide"
        transparent
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Select a Client</Text>

            {clients.map((c) => {
              const isSelected = selected?.xid === c.xid;
              return (
                <Pressable
                  key={c.xid}
                  onPress={() => {
                    dispatch(selectClient(c.xid));
                    setOpen(false);
                  }}
                  style={[
                    styles.clientItem,
                    isSelected && styles.selectedItem
                  ]}
                >
                  <Text
                    style={[
                      styles.clientText,
                      isSelected && styles.selectedText
                    ]}
                  >
                    {c.name}
                  </Text>
                </Pressable>
              );
            })}

            <Pressable onPress={() => setOpen(false)}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 12,
  },
  selectorButton: {
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    backgroundColor: "#f7f7f7",
  },
  selectorLabel: {
    fontSize: 16,
    fontWeight: "500",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.2)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalBox: {
    width: "100%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    maxHeight: "70%",
  },
  modalTitle: {
    fontWeight: "700",
    fontSize: 18,
    marginBottom: 16,
  },
  clientItem: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  clientText: {
    fontSize: 16,
  },
  selectedItem: {
    backgroundColor: "#007bff22",
  },
  selectedText: {
    fontWeight: "700",
    color: "#007bff",
  },
  closeText: {
    textAlign: "center",
    marginTop: 16,
    color: "#007bff",
    fontWeight: "600",
  },
});
