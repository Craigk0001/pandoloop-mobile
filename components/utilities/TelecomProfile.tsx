import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Image, Text, TouchableOpacity, View } from "react-native";

function Tag({ label }) {
  return (
    <View style={styles.tag}>
      <Text style={styles.tagText}>{label}</Text>
    </View>
  );
}

export function TelecomProfile({ utilityProfile }) {
  console.log("TelecomProfile")
  const image = utilityProfile?.files?.[0]?.preview_url;
  const { propertyId } = useLocalSearchParams();

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={() =>
        router.push({
          pathname:
            "/(app)/(property-management)/[propertyId]/asset/[assetXid]",
          params: {
            propertyId: propertyId,
            assetXid: utilityProfile.xid,
          },
        })
      }
    >
      {image ? (
        <Image source={{ uri: image }} style={styles.image} />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Ionicons name="cube-outline" size={24} color="#999" />
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.name}>Internet/TV/landline</Text>

        {utilityProfile?.water_toby_location && (
          <Text style={styles.location}>
            {utilityProfile.water_toby_location}
          </Text>
        )}

        <View style={styles.tags}>
          {utilityProfile?.telecom_external_notes && <Tag label="Notes" />}
          {utilityProfile?.has_landline == 2 && <Tag label="Landline" />}
          {utilityProfile?.has_fibre == 2 && <Tag label="Fibre" />}
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color="#ccc" />
    </TouchableOpacity>
  );
}

const styles = {
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  image: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginRight: 12,
  },
  imagePlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: "#f2f2f2",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
  },
  location: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  tags: {
    flexDirection: "row",
    marginTop: 6,
  },
  tag: {
    backgroundColor: "#eef2ff",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginRight: 6,
  },
  tagText: {
    fontSize: 11,
    color: "#3b5bdb",
    fontWeight: "500",
  },
};
