import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

function Tag({ label, color, backgroundColor }) {
  return (
    <View style={[styles.tag, { backgroundColor }]}>
      <Text style={[styles.tagText, { color }]}>{label}</Text>
    </View>
  );
}

export function KeyActionListItem({ key_action }) {
  const { keyId } = useLocalSearchParams();

  return (
    <View style={styles.row}>
      <View style={styles.content}>
        <Text style={styles.title}>
          {key_action.action === 1 ? (
            <Text>Note added</Text>
          ) : key_action.action === 2 ? (
            <Text>Key signed in</Text>
          ) : key_action.action === 3 ? (
            <Text>
              Key signed out to {key_action?.signed_out_to?.name} [
              {key_action?.signed_out_to?.type}]
            </Text>
          ) : key_action.action === 4 ? (
            <Text>Key created</Text>
          ) : key_action.action === 5 ? (
            <Text>Key updated</Text>
          ) : key_action.action === 6 ? (
            <Text>Archive key</Text>
          ) : key_action.action === 7 ? (
            <Text>Restore key</Text>
          ) : key_action.action === 8 ? (
            <Text>Reveal key</Text>
          ) : key_action.action === 9 ? (
            <Text>Key revealed during edit</Text>
          ) : key_action.action === 10 ? (
            <Text>RFID assigned</Text>
          ) : key_action.action === 11 ? (
            <Text>RFID unassigned</Text>
          ) : (
            <Text>Unsupported action</Text>
          )}
        </Text>

        <Text style={styles.location}>
          <Text>{key_action.agent}</Text>
        </Text>

        {key_action.since_action && (
          <Text style={styles.description}>{key_action.since_action} ago</Text>
        )}

        <View style={styles.tags}>
          {key_action.action === 2 && (
            <Tag label="Signed in" color="#1d4ed8" backgroundColor="#dbeafe" />
          )}
          {key_action.action === 3 && (
            <Tag label="Signed out" color="#d81d1d" backgroundColor="#fedbdb" />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = {
  row: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
  },
  location: {
    fontSize: 13,
    color: "#555",
    marginTop: 2,
  },
  description: {
    fontSize: 12,
    color: "#777",
    marginTop: 2,
  },
  tags: {
    flexDirection: "row",
    marginTop: 6,
    flexWrap: "wrap",
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginRight: 6,
    marginTop: 4,
  },
  tagText: {
    fontSize: 11,
    fontWeight: "600",
  },
};
