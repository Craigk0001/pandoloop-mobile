import { router, useLocalSearchParams } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";


function Tag({ label, color, backgroundColor }) {
  return (
    <View style={[styles.tag, { backgroundColor }]}>
      <Text style={[styles.tagText, { color }]}>{label}</Text>
    </View>
  );
}

function getExpiryTag(alarm) {
  if (alarm.is_expired) {
    return { label: "Expired", color: "#dc2626", backgroundColor: "#fee2e2" };
  }

  if (alarm.days_until_expiry <= 180) {
    return {
      label: "Expiring soon",
      color: "#b45309",
      backgroundColor: "#fef3c7",
    };
  }

  return {
    label: "Compliant",
    color: "#047857",
    backgroundColor: "#d1fae5",
  };
}

export function AlarmListItem({ alarm }) {
  const status = getExpiryTag(alarm);
  const { propertyId } = useLocalSearchParams();

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={() =>
        router.push({
          pathname: "/(app)/(property-management)/[propertyId]/alarm/[alarmXid]",
          params: {
            propertyId: propertyId,
            alarmXid: alarm.xid,
          },
        })
      }
    >
      <View style={styles.content}>
        <Text style={styles.title}>
          {alarm.alarm_type?.name}
        </Text>

        <Text style={styles.location}>
          {alarm.location}
        </Text>

        {alarm.description && (
          <Text style={styles.description}>
            {alarm.description}
          </Text>
        )}

        <View style={styles.tags}>
          <Tag {...status} />
          {!alarm.is_existing && (
            <Tag
              label="New"
              color="#1d4ed8"
              backgroundColor="#dbeafe"
            />
          )}
        </View>
      </View>
    </TouchableOpacity>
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