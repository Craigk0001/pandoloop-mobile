import { AlarmListItem } from "@/components/alarms/AlarmListItem";
import { AssetListItem } from "@/components/assets/AssetListItem";
import EmptyState from "@/components/empty/EmptyState";
import { apiFetch } from "@/utils/apiClient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import placeholderPreview from "@/assets/images/landscape-placeholder.png";
import { BodyCorpProfile } from "@/components/utilities/BodyCorpProfile";
import { CouncilProfile } from "@/components/utilities/CouncilProfile";
import { GasProfile } from "@/components/utilities/GasProfile";
import { PowerProfile } from "@/components/utilities/PowerProfile";
import { TelecomProfile } from "@/components/utilities/TelecomProfile";
import { WastewaterProfile } from "@/components/utilities/WastewaterProfile";
import { WaterSupplyProfile } from "@/components/utilities/WaterSupplyProfile";

export default function PropertyOverview() {
  const router = useRouter();
  const { propertyId, newAlarmXid, deletedAlarmXid } = useLocalSearchParams();

  const [property, setProperty] = useState(null);
  const [assets, setAssets] = useState<any[]>([]);
  const [alarms, setAlarms] = useState<any[]>([]);

  useEffect(() => {
    async function fetchProperty() {
      const res = await apiFetch(`/api/v1/property/${propertyId}/`);
      if (res.ok) {
        const data = await res.json();
        console.log(data);
        console.log(data.assets)
        console.log(data.alarms)
        setProperty(data);
        setAssets(data.assets ?? []);
        setAlarms(data.alarms ?? []);
        console.log(
          data?.cover_photo?.preview_url
            ? data.cover_photo.preview_url
            : "No cover photo.",
        );
      }
    }
    fetchProperty();
  }, [propertyId]);

  useEffect(() => {
    if (newAlarmXid && alarms.length > 0) {
      const alarm = alarms.find((a) => a.xid === newAlarmXid);
      if (alarm) {
        router.push({
          pathname: `/(app)/(property-management)/[propertyId]/alarm/[alarmXid]`,
          params: { propertyId, alarmXid: newAlarmXid },
        });
      }
    }
  }, [newAlarmXid, alarms]);

  const getElectricityLocation = (u) =>
    u.electricity_isolation_location ||
    u.electricity_meter_location ||
    "Location not recorded";

  {
    /* Loading State */
  }
  if (!property)
    return <ActivityIndicator size="large" style={{ marginTop: 20 }} />;

  const utilities = property.utility_profile;
  console.log("utilities: " + utilities)

  // const criticalItems = [
  //   {
  //     title: "Power",
  //     icon: "⚡",
  //     location:
  //       utilities.electricity_isolation_location ||
  //       utilities.electricity_meter_location,
  //     image: null,
  //     imageCount: 0,
  //     route: "ElectricityDetails",
  //   },
  //   {
  //     title: "Water",
  //     icon: "💧",
  //     location: utilities.water_toby_location,
  //     image: null,
  //     imageCount: 0,
  //     route: "WaterDetails",
  //   },
  //   {
  //     title: "Gas",
  //     icon: "🔥",
  //     location: utilities.gas_isolation_valve_location,
  //     image: null,
  //     imageCount: 0,
  //     route: "GasDetails",
  //   },
  // ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Property Image */}
      <View style={styles.imageWrapper}>
        {property?.cover_photo ? (
          <Image
            source={property?.cover_photo.preview_url}
            style={styles.image}
          />
        ) : (
          <Image source={placeholderPreview} style={styles.image} />
        )}
        <TouchableOpacity
          style={styles.imageOverlay}
          onPress={() => router.push(`/${propertyId}/change-cover-photo`)}
        >
          <Text style={styles.imageActionText}>
            {property?.cover_photo ? "Change photo" : "Add photo"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Address & People */}
      <View style={styles.card}>
        <Text style={styles.address}>{property.address}</Text>
        <Text style={styles.meta}>
          Owner: {property.owner_entity.display_name}
        </Text>
        <Text style={styles.meta}>
          Agent: {property.managing_agent.persona}
        </Text>
      </View>

      {/* Hot Notes */}
      <View style={styles.card}>
        <SectionHeader title="Hot Notes" />

        <NoteBlock title="Property Hot Note" note={property.quick_notes} />
        <NoteBlock
          title="Owner Hot Note"
          note="Owner prefers email contact only."
        />
      </View>

      {/* Utilities */}
      <View style={styles.card}>
        <SectionHeader title="Utilities" action="Edit" onPress={() => {}} />
        <PowerProfile utilityProfile={utilities} />
        <GasProfile utilityProfile={utilities} />
        <WaterSupplyProfile utilityProfile={utilities} />
        <WastewaterProfile utilityProfile={utilities} />
        <TelecomProfile utilityProfile={utilities} />
        <CouncilProfile utilityProfile={utilities} />
        <BodyCorpProfile utilityProfile={utilities} />
      </View>

      {/* Assets / Chattels */}
      <View style={styles.card}>
        <SectionHeader
          title={`Assets / Chattels (${assets.length})`}
          action="Add"
          onPress={() =>
            router.push({
              pathname: "/(app)/(property-management)/[propertyId]/asset/add",
              params: {
                propertyId: propertyId,
              },
            })
          }
        />

        {/* {assets.length === 0 ? (
          <EmptyState text="No assets recorded for this property" />
        ) : (
          assets.map((asset) => <AssetListItem key={asset.xid} asset={asset} />)
        )} */}

        {(!assets || !Array.isArray(assets) || assets.length === 0) ? (
          <EmptyState text="No assets recorded for this property" />
        ) : (
          assets.map((asset) => <AssetListItem key={asset.xid} asset={asset} />)
        )}
      </View>

      {/* Alarms */}
      <View style={styles.card}>
        <SectionHeader
          title={`Alarms (${alarms.length})`}
          action="Add"
          onPress={() =>
            router.push({
              pathname: "/(app)/(property-management)/[propertyId]/alarm/add",
              params: {
                propertyId: propertyId,
              },
            })
          }
        />

        {(!alarms || !Array.isArray(alarms) || alarms.length === 0) ? (
          <EmptyState text="No alarms recorded for this property" />
        ) : (
          alarms.map((alarm) => <AlarmListItem key={alarm.xid} alarm={alarm} />)
        )}

        {/* {alarms.length === 0 ? (
          <EmptyState text="No alarms recorded for this property" />
        ) : (
          alarms.map((alarm) => <AlarmListItem key={alarm.xid} alarm={alarm} />)
        )} */}
      </View>

      {/* Tenancies */}
      <View style={styles.card}>
        <SectionHeader title="Tenancies" />
        <TouchableOpacity
          style={styles.navRow}
          onPress={() => router.push("tenancies")}
        >
          <Text style={styles.navText}>View Tenancies</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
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

function KeyValueRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.kvRow}>
      <Text style={styles.kvLabel}>{label}</Text>
      <Text style={styles.kvValue}>{value}</Text>
    </View>
  );
}

const CriticalUtilityCard = ({
  icon,
  title,
  location,
  image,
  imageCount,
  onPress,
}) => {
  return (
    <TouchableOpacity style={styles.utilityCard} onPress={onPress}>
      <View style={styles.header}>
        <Text style={styles.icon}>{icon}</Text>
        <Text style={styles.title}>{title}</Text>
      </View>

      <Text style={styles.location}>{location || "Location not recorded"}</Text>

      <View style={styles.imageRow}>
        {image ? (
          <Image source={{ uri: image }} style={styles.utilityImage} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text>No image</Text>
          </View>
        )}

        {imageCount > 1 && (
          <Text style={styles.imageCount}>+{imageCount - 1}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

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
  image: {
    width: "100%",
    height: "100%",
  },

  card: {
    backgroundColor: "#fff",
    margin: 12,
    padding: 16,
    borderRadius: 12,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },

  address: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 6,
  },
  meta: {
    color: "#555",
    marginBottom: 2,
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

  kvRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  kvLabel: {
    color: "#555",
  },
  kvValue: {
    fontWeight: "500",
  },

  navRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  navText: {
    fontSize: 15,
    fontWeight: "500",
  },
  chevron: {
    fontSize: 20,
    color: "#999",
  },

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

  utilityCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },

  icon: {
    fontSize: 18,
    marginRight: 8,
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
  },

  location: {
    fontSize: 14,
    color: "#444",
    marginBottom: 10,
  },

  imageRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  utilityImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
  },

  imagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 10,
    backgroundColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
  },

  imageCount: {
    marginLeft: 8,
    fontWeight: "600",
    color: "#666",
  },
});

// "utility_profile": {
//   "council_external_notes": "",
//   "council_internal_notes": "",
//   "electricity_delivery_system": 3,
//   "electricity_delivery_system_display": "Mains supply",
//   "electricity_delivery_system_other": null,
//   "electricity_external_notes": "",
//   "electricity_internal_notes": "",
//   "electricity_isolation_location": null,
//   "electricity_liability_default": 2,
//   "electricity_location_id": "0009513160LNECC",
//   "electricity_meter_location": null,
//   "electricity_separately_metered": 2,
//   "electricity_supplier": null,
//   "fibre_network_terminal_location_id": null,
//   "gas_delivery_system": 3,
//   "gas_delivery_system_display": "Bottled",
//   "gas_delivery_system_other": null,
//   "gas_external_notes": "",
//   "gas_internal_notes": "",
//   "gas_isolation_valve_location": "At gas bottle station - below the irrigation pump room.",
//   "gas_liability_default": 2,
//   "gas_location_id": null,
//   "gas_meter_location": "N/A - gas bottle supply",
//   "gas_separately_metered": 2,
//   "gas_supplier": null,
//   "has_electricity_supply": 2,
//   "has_fibre": 3,
//   "has_fibre_display": "No",
//   "has_gas_supply": 2,
//   "has_landline": 1,
//   "has_landline_display": "Unknown",
//   "has_wastewater": 2,
//   "has_water_supply": 2,
//   "landline_external_notes": "",
//   "landline_internal_notes": "",
//   "region": 15,
//   "security_alarm": false,
//   "security_alarm_notes": null,
//   "telecom_external_notes": "Recommend using StarLink or LightSpeed (local provider of wireless internet 40mbs up and 40mbs down).",
//   "telecom_internal_notes": "",
//   "territorial_authority": 18,
//   "territorial_authority_settings": 1,
//   "wastewater_external_notes": "",
//   "wastewater_internal_notes": "",
//   "wastewater_liability_default": 2,
//   "wastewater_location_id": null,
//   "wastewater_meter_location": null,
//   "wastewater_separately_metered": 2,
//   "wastewater_system": 4,
//   "wastewater_system_display": "Septic tank",
//   "wastewater_system_other": null,
//   "water_delivery_system": 4,
//   "water_delivery_system_display": "Tanked supply",
//   "water_delivery_system_other": null,
//   "water_external_notes": "",
//   "water_internal_notes": "",
//   "water_liability_default": 1,
//   "water_location_id": null,
//   "water_meter_location": null,
//   "water_separately_metered": 2,
//   "water_toby_location": null,
//   "xid": "3ec46308-0e03-46cd-a3fb-7f1778852597"
// }
