import { RootState } from "@/store";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";

import { apiFetch } from "@/utils/apiClient";

interface PropertyType {
  xid: string;
  address: string;
  sort_code: string;
  managin_agent: string;
  beds: number;
  bath: number;
  is_advertised: boolean;
  is_lost_management: boolean;
  is_under_management: boolean;
}

interface Props {
  onPropertyPress: (property: PropertyType) => void;
}

export default function FindProperty() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeProperties, setActiveProperties] = useState<PropertyType[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<PropertyType[]>(
    [],
  );
  const [refreshing, setRefreshing] = useState(false);
  const selectedClient = useSelector(
    (s: RootState) => s.account.selectedClient,
  );

  // Filters state
  const [filterAdvertised, setFilterAdvertised] = useState(false);
  const [filterProspective, setFilterProspective] = useState(false);
  const [filterLost, setFilterLost] = useState(false);

  async function getActiveProperties() {
    setLoading(true);
    try {
      const selectedClientId = selectedClient?.xid;
      const res = await apiFetch(
        `/api/v1/property?client_id=${selectedClientId}`,
        {
          headers: {
            "X-Client-Id": selectedClientId,
          },
        },
      );
      console.log("RESPONSE?", res);
      if (res.ok) {
        const data: PropertyType[] = await res.json();
        console.log("DATA?", data);
        setActiveProperties(data);
        setFilteredProperties(data);
      } else {
        console.log("Error fetching properties", res.status);
      }
    } catch (err) {
      console.log("API error:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    console.log("GET THEM");
    getActiveProperties();
  }, []);

  useEffect(() => {
    filterResults();
  }, [
    query,
    activeProperties,
    filterAdvertised,
    filterProspective,
    filterLost,
  ]);

  const onRefresh = () => {
    setRefreshing(true);
    getActiveProperties().finally(() => {
      setRefreshing(false);
    });
  };

  const filterResults = () => {
    const lowerSearch = query.toLowerCase();
    const filtered = activeProperties.filter((p) => {
      const address = p.address ?? "";
      const sortCode = p.sort_code ?? "";
      const agent = p.managin_agent ?? "";

      const matchesQuery =
        address.toLowerCase().includes(lowerSearch) ||
        sortCode.toLowerCase().includes(lowerSearch) ||
        agent.toLowerCase().includes(lowerSearch);

      const matchesFilters =
        (!filterAdvertised || p.is_advertised) &&
        (!filterProspective || !p.is_under_management) &&
        (!filterLost || p.is_lost_management);

      return matchesQuery && matchesFilters;
    });

    setFilteredProperties(filtered);
  };

  const handlePropertyPress = (property: PropertyType) => {
    // navigate to property-overview and pass property data as params
    router.push({
      pathname: "/[propertyId]",
      params: { propertyId: property.xid },
    });
  };

  const renderProperty = ({ item }: { item: PropertyType }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => handlePropertyPress(item)}
    >
      <View style={styles.cardContent}>
        <Text style={styles.address}>{item.address}</Text>
        <Text style={styles.details}>
          Beds: {item.beds} | Bath: {item.bath} | Agent: {item.managin_agent}
        </Text>
        <View style={styles.statusContainer}>
          {item.is_advertised && (
            <Text style={[styles.status, styles.advertised]}>Advertised</Text>
          )}
          {!item.is_under_management && (
            <Text style={[styles.status, styles.prospective]}>Prospective</Text>
          )}
          {item.is_lost_management && (
            <Text style={[styles.status, styles.lostManagement]}>Lost</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by address, agent, or code..."
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery("")}>
            <FontAwesome5 name="times" size={18} color="#888" />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Bar */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={styles.filterBarContent}
      >
        <TouchableOpacity
          style={[
            styles.filterButton,
            filterAdvertised && styles.filterButtonActive,
          ]}
          onPress={() => setFilterAdvertised((prev) => !prev)}
        >
          <Text
            style={[
              styles.filterText,
              filterAdvertised && styles.filterTextActive,
            ]}
          >
            Advertised
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filterProspective && styles.filterButtonActive,
          ]}
          onPress={() => setFilterProspective((prev) => !prev)}
        >
          <Text
            style={[
              styles.filterText,
              filterProspective && styles.filterTextActive,
            ]}
          >
            Prospective
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filterLost && styles.filterButtonActive]}
          onPress={() => setFilterLost((prev) => !prev)}
        >
          <Text
            style={[styles.filterText, filterLost && styles.filterTextActive]}
          >
            Lost
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Loading State */}
      {loading && <ActivityIndicator size="large" style={{ marginTop: 20 }} />}

      {/* Empty State */}
      {!loading && filteredProperties.length === 0 && (
        <Text style={styles.emptyText}>No keys found for this address.</Text>
      )}

      {/* Results List */}
      {!loading && filteredProperties.length > 0 && (
        <FlatList
          data={filteredProperties}
          keyExtractor={(item) => item.xid}
          renderItem={renderProperty}
          ListEmptyComponent={() => (
            <View style={{ padding: 20, alignItems: "center" }}>
              <Text>No properties found</Text>
            </View>
          )}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={{ paddingBottom: 100, flexGrow: 1 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  emptyText: {
    marginTop: 40,
    textAlign: "center",
    color: "#777",
    fontSize: 16,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingVertical: 10,
    paddingLeft: 6,
    paddingRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  searchInput: {
    flex: 1,
    paddingVertical: 0,
    marginVertical: 0,
    // outlineStyle: "none", // Only needed for the web, not android or ios.
  },
  filterBarContent: {
    flexDirection: "row",
    marginBottom: 10,
    alignItems: "center", // only here
    paddingHorizontal: 10,
  },
  filterBar: {
    minHeight: 40, // ensures web doesn’t shrink it to 0
    flexGrow: 0,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#e3e3e3",
    borderRadius: 20,
    marginRight: 10,
    color: "#000",
  },
  filterButtonActive: { backgroundColor: "#007bff" },
  filterText: { color: "#000" },
  filterTextActive: { color: "#fff" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    boxShadow: "0 2px 2px rgba(0,0,0,0.15)",
  },
  cardContent: {},
  address: { fontWeight: "bold", fontSize: 16, marginBottom: 5 },
  details: { color: "#555", marginBottom: 5 },
  statusContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginVertical: -2,
  },
  status: {
    marginRight: 5,
    marginBottom: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 12,
    color: "#fff",
  },
  advertised: { backgroundColor: "#28a745" },
  prospective: { backgroundColor: "#007bff" },
  lostManagement: { backgroundColor: "#dc3545" },
});
