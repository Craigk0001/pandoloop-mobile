import SearchableSelect from "@/components/ui/searchable-select";
import { RootState } from "@/store";
import { apiFetch, apiPatch } from "@/utils/apiClient";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import type { KeyItem } from "./signout-key";

type FormData = {
  userType: string;
  relatedEntityId?: string;
  relatedEntityName?: string;
  other_contact?: string;
  is_long_term: boolean;
  send_reminders: boolean;
  to_phone?: string;
  reminder_grace_period?: string;
  reminder_frequency?: string;
  reminder_message?: string;
  note?: string;
};

type Option = {
  label: string;
  value: string;
  to_phone?: string;
};

export default function ConfirmSignOutScreen() {
  const { selectedKeys } = useLocalSearchParams();
  const initialKeys: KeyItem[] = selectedKeys
    ? JSON.parse(selectedKeys as string)
    : [];

  const [keys, setKeys] = useState<KeyItem[]>(initialKeys);
  const [saving, setSaving] = useState(false);

  const {
    control,
    watch,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      userType: "Me",
      is_long_term: false,
      send_reminders: true,
      reminder_grace_period: "10",
      reminder_frequency: "5",
    },
  });

  const userType = watch("userType");
  const is_long_term = watch("is_long_term");
  const send_reminders = watch("send_reminders");

  const [agents, setAgents] = useState<Option[]>([]);
  const [tenants, setTenants] = useState<Option[]>([]);
  const [owners, setOwners] = useState<Option[]>([]);
  const [suppliers, setSuppliers] = useState<Option[]>([]);

  useEffect(() => {
    loadDropdownData();
  }, []);

  const selectedClient = useSelector(
    (s: RootState) => s.account.selectedClient,
  );

  async function loadDropdownData() {
    try {
      const selectedClientId = selectedClient?.xid;
      const [a, t, o, s] = await Promise.all([
        apiFetch(`/api/v1/business/agents?client_id=${selectedClientId}`, {
          headers: {
            "X-Client-Id": selectedClientId,
          },
        }),
        apiFetch(`/api/v1/tenants?client_id=${selectedClientId}`, {
          headers: {
            "X-Client-Id": selectedClientId,
          },
        }),
        apiFetch(`/api/v1/owner?client_id=${selectedClientId}`, {
          headers: {
            "X-Client-Id": selectedClientId,
          },
        }),
        apiFetch(`/api/v1/suppliers?client_id=${selectedClientId}`, {
          headers: {
            "X-Client-Id": selectedClientId,
          },
        }),
      ]);

      if (a.ok) {
        const data = await a.json();
        setAgents(
          data.map((x: any) => ({
            label: x.persona,
            value: x.xid,
          })),
        );
      }

      if (t.ok) {
        const data = await t.json();
        setTenants(
          data.map((x: any) => ({
            label: x.name,
            value: x.xid,
          })),
        );
      }

      if (o.ok) {
        const data = await o.json();
        setOwners(
          data.map((x: any) => ({
            label: x.display_name,
            value: x.xid,
          })),
        );
      }

      if (s.ok) {
        const data = await s.json();
        setSuppliers(
          data.map((x: any) => ({
            label: x.name,
            value: x.xid,
          })),
        );
      }
    } catch (err) {
      console.log("Dropdown load error", err);
    }
  }

  const removeKey = (xid: string) => {
    setKeys((prev) => prev.filter((k) => k.xid !== xid));
  };

  const onSubmit = async (data: FormData) => {
    if (keys.length === 0) {
      Alert.alert("Error", "No keys selected");
      return;
    }

    const selectedClientId = selectedClient?.xid;

    const key_xids = Object.values(keys).map((item) => item.xid);

    const payload = {
      keys: key_xids,
      ...data,
    };

    console.log("SUBMIT:", payload);

    setSaving(true);
    try {
      const res = await apiPatch(`/api/v1/key/signout/`, payload, {
        headers: {
          "Content-Type": "application/json",
          "X-Client-Id": selectedClientId,
        },
      });
      console.log("submit data");
      console.log(res);
      const data = await res.json();
      console.log(data);
      if (!res.ok) throw new Error(JSON.stringify(data));

      Alert.alert("Success", "Keys signed out!");
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View style={{ flex: 1, padding: 16 }}>
        <Text style={styles.title}>Confirm key sign out</Text>

        {/* Selected Keys */}

        {keys.map((item) => (
          <View key={item.xid} style={styles.keyRow}>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={{ flex: 1 }}>
                {item?.property_address}
              </Text>
              <Text numberOfLines={1} style={{ flex: 1 }}>
                {item?.key_tag}
              </Text>
            </View>
            <TouchableOpacity onPress={() => removeKey(item.xid)}>
              <Text style={{ color: "red" }}>Remove</Text>
            </TouchableOpacity>
          </View>
        ))}

        {/* User Type */}
        <Text style={styles.label}>Who is signing out?</Text>
        <Controller
          control={control}
          name="userType"
          rules={{ required: "Required" }}
          render={({ field: { value, onChange } }) => (
            <View style={styles.row}>
              {[
                "Me",
                "Other agent",
                "Tenant",
                "Owner",
                "Supplier",
                "Other",
              ].map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => onChange(type)}
                  style={[styles.chip, value === type && styles.chipActive]}
                >
                  <Text>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        />
        {errors.userType && <Text style={styles.error}>Required</Text>}

        <Controller
          control={control}
          name="relatedEntityId"
          rules={{
            validate: (val) => {
              if (
                ["Other agent", "Tenant", "Owner", "Supplier"].includes(
                  userType,
                ) &&
                !val
              ) {
                return "Selection required";
              }
              return true;
            },
          }}
          render={({ field: { value, onChange } }) => {
            let options: Option[] = [];

            if (userType === "Other agent") options = agents;
            if (userType === "Tenant") options = tenants;
            if (userType === "Owner") options = owners;
            if (userType === "Supplier") options = suppliers;

            if (!options.length) return null;

            return (
              <SearchableSelect
                options={options}
                value={value}
                onChange={(selected) => {
                  onChange(selected.value);

                  // store name
                  setValue("relatedEntityName", selected.label);

                  // 🔥 auto-fill phone
                  if (selected.to_phone) {
                    setValue("to_phone", selected.to_phone);
                  }
                }}
                placeholder={`Select ${userType}`}
              />
            );
          }}
        />

        {errors.relatedEntityId && (
          <Text style={styles.error}>{errors.relatedEntityId.message}</Text>
        )}

        {/* NAME (only for Other) */}
        {userType === "Other" && (
          <Controller
            control={control}
            name="other_contact"
            rules={{ required: "Name required" }}
            render={({ field: { value, onChange } }) => (
              <TextInput
                placeholder="Enter name"
                value={value}
                onChangeText={onChange}
                style={styles.input}
              />
            )}
          />
        )}
        {errors.other_contact && (
          <Text style={styles.error}>{errors.other_contact.message}</Text>
        )}

        <Controller
          control={control}
          name="to_phone"
          rules={{
            required: "Phone required",
            pattern: {
              value: /^[0-9+ ]+$/,
              message: "Invalid phone",
            },
          }}
          render={({ field: { value, onChange } }) => (
            <TextInput
              placeholder="Phone number"
              value={value}
              onChangeText={onChange}
              style={styles.input}
            />
          )}
        />
        {errors.to_phone && (
          <Text style={styles.error}>{errors.to_phone.message}</Text>
        )}

        {/* LONG TERM */}
        <Controller
          control={control}
          name="is_long_term"
          render={({ field: { value, onChange } }) => (
            <View style={styles.switchRow}>
              <Text>Long term signout</Text>
              <Switch value={value} onValueChange={onChange} />
            </View>
          )}
        />

        {/* SEND REMINDERS */}
        {!is_long_term && (
          <Controller
            control={control}
            name="send_reminders"
            render={({ field: { value, onChange } }) => (
              <View style={styles.switchRow}>
                <Text>Send reminders</Text>
                <Switch value={value} onValueChange={onChange} />
              </View>
            )}
          />
        )}

        {/* REMINDER FIELDS */}
        {send_reminders && !is_long_term && (
          <>
            <Controller
              control={control}
              name="reminder_grace_period"
              rules={{ required: "Required" }}
              render={({ field: { value, onChange } }) => (
                <TextInput
                  placeholder="First reminder (days)"
                  value={value}
                  onChangeText={onChange}
                  keyboardType="numeric"
                  style={styles.input}
                />
              )}
            />

            <Controller
              control={control}
              name="reminder_frequency"
              render={({ field: { value, onChange } }) => (
                <TextInput
                  placeholder="Repeat every (days)"
                  value={value}
                  onChangeText={onChange}
                  keyboardType="numeric"
                  style={styles.input}
                />
              )}
            />

            <Controller
              control={control}
              name="reminder_message"
              render={({ field: { value, onChange } }) => (
                <TextInput
                  placeholder="Reminder message"
                  value={value}
                  onChangeText={onChange}
                  style={styles.input}
                />
              )}
            />
          </>
        )}

        {/* NOTE */}
        <Controller
          control={control}
          name="note"
          render={({ field: { value, onChange } }) => (
            <TextInput
              placeholder="Note"
              value={value}
              onChangeText={onChange}
              style={styles.input}
            />
          )}
        />

        {/* Submit */}
        <TouchableOpacity
          style={styles.button}
          onPress={handleSubmit(onSubmit)}
          disabled={saving}
        >
          <Text style={{ color: "#fff", textAlign: "center" }}>
            Confirm sign out
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10, backgroundColor: "#f9f9f9" },
  title: { fontSize: 22, fontWeight: "600", marginBottom: 12 },
  label: { marginTop: 16, fontWeight: "600" },

  keyRow: {
    flexDirection: "row",
    // justifyContent: "space-between",
    padding: 10,
    borderBottomWidth: 1,
  },

  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },

  chip: {
    padding: 8,
    borderWidth: 1,
    borderRadius: 5,
    margin: 4,
  },

  chipActive: {
    backgroundColor: "#E8F5E9",
    borderColor: "#4CAF50",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
  },

  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },

  button: {
    marginTop: 20,
    padding: 14,
    backgroundColor: "#4CAF50",
    borderRadius: 8,
  },

  error: {
    color: "red",
    marginTop: 4,
  },
});
