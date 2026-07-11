import React, { useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Option = {
  label: string;
  value: string;
  phone?: string;
};

type Props = {
  options: Option[];
  value?: string;
  onChange: (option: Option) => void;
  placeholder?: string;
};

export default function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = "Select...",
}: Props) {
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState("");

  const selected = options.find((o) => o.value === value);

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      {/* Trigger */}
      <TouchableOpacity onPress={() => setVisible(true)} style={styles.input}>
        <Text>{selected ? selected.label : placeholder}</Text>
      </TouchableOpacity>

      {/* Modal */}
      <Modal visible={visible} animationType="slide">
        <View style={{ flex: 1, padding: 16 }}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => {
                onChange({ label: "", value: "" });
                setVisible(false);
              }}
            >
              <Text style={{ color: "red" }}>Clear</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setVisible(false)}>
              <Text style={{ color: "#007AFF" }}>Close</Text>
            </TouchableOpacity>
          </View>

          {/* Search */}
          <TextInput
            placeholder="Search..."
            value={search}
            onChangeText={setSearch}
            style={styles.search}
            autoFocus
          />

          {/* Results */}
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.value}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.option}
                onPress={() => {
                  onChange(item);
                  setVisible(false);
                  setSearch("");
                }}
              >
                <Text style={{ fontSize: 16 }}>{item.label}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    marginTop: 10,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 10,
  },

  title: {
    fontSize: 20,
    fontWeight: "600",
  },

  search: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },

  option: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
});
