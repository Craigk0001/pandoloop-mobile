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

export function AssetListItem({ asset }) {
  const image = asset.files?.[0]?.preview_url;
  const { propertyId } = useLocalSearchParams();

  return (
    <TouchableOpacity
      style={styles.assetRow}
      onPress={() =>
        router.push({
          pathname:
            "/(app)/(property-management)/[propertyId]/asset/[assetXid]",
          params: {
            propertyId: propertyId,
            assetXid: asset.xid,
          },
        })
      }
    >
      {image ? (
        <Image source={{ uri: image }} style={styles.assetImage} />
      ) : (
        <View style={styles.assetImagePlaceholder}>
          <Ionicons name="cube-outline" size={24} color="#999" />
        </View>
      )}

      <View style={styles.assetInfo}>
        <Text style={styles.assetName}>{asset.name}</Text>

        {asset.location && (
          <Text style={styles.assetLocation}>{asset.location}</Text>
        )}

        <View style={styles.assetTags}>
          {asset.is_chattel && <Tag label="Chattel" />}
          {asset.is_gas && <Tag label="Gas" />}
          {asset.is_electric && <Tag label="Electric" />}
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color="#ccc" />
    </TouchableOpacity>
  );
}

const styles = {
  assetRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  assetImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginRight: 12,
  },
  assetImagePlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: "#f2f2f2",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  assetInfo: {
    flex: 1,
  },
  assetName: {
    fontSize: 16,
    fontWeight: "600",
  },
  assetLocation: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  assetTags: {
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
