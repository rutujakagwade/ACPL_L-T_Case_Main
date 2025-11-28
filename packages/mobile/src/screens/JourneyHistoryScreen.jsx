/**
 * Journey History Screen (Clean + Enhanced UI + No Text Errors)
 */

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  TextInput,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import * as SecureStore from "expo-secure-store";
import { journeyAPI } from "../services/api";

const JourneyHistoryScreen = ({ navigation }) => {
  const [journeys, setJourneys] = useState([]);
  const [filteredJourneys, setFilteredJourneys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchJourneys();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      fetchJourneys();
    }, [])
  );

  useEffect(() => {
    applySearchFilter();
  }, [journeys, searchQuery]);

  const fetchJourneys = async () => {
    try {
      setLoading(true);

      const token = await SecureStore.getItemAsync("authToken");
      const userData = await SecureStore.getItemAsync("userData");

      // API Call
      const response = await journeyAPI.getJourneys({
        limit: 100,
        page: 1,
      });

      let journeyList =
        response?.data?.journeys ||
        response?.data?.data?.journeys ||
        [];

      // Clean and sanitize items
      const cleaned = journeyList.map((j) => ({
        _id: j._id || Math.random().toString(),
        name: j.name || "Unnamed Journey",
        customerName: j.customerName || null,
        natureOfWork: j.natureOfWork || null,
        typeOfVisit: j.typeOfVisit || null,
        numberOfMachines: j.numberOfMachines || null,
        siteLocation: j.siteLocation || j.endAddress,
        status: j.status || "unknown",
        startAddress: j.startAddress || "Unknown Start",
        endAddress: j.endAddress || "Unknown End",
        startTimestamp: j.startTimestamp || new Date(),
        endTimestamp: j.endTimestamp,
        startCoordinates: j.startCoordinates,
        endCoordinates: j.endCoordinates,
        calculatedDistance: Number(j.calculatedDistance || 0),
        gpsOffline: j.gpsOffline,
        gpsOfflineReason: j.gpsOfflineReason,
        notes: j.notes,
        expenseId: j.expenseId, // Include full expense object for detailed view
      }));

      setJourneys(cleaned);
    } catch (error) {
      Alert.alert("Error", "Failed to load journey history.");
      setJourneys([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const applySearchFilter = () => {
    if (!searchQuery.trim()) {
      setFilteredJourneys(journeys);
      return;
    }

    const query = searchQuery.toLowerCase().trim();
    const filtered = journeys.filter((j) => {
      return (
        j.name.toLowerCase().includes(query) ||
        j.startAddress.toLowerCase().includes(query) ||
        j.endAddress.toLowerCase().includes(query)
      );
    });

    setFilteredJourneys(filtered);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchJourneys();
  };

  const getStatusColor = (status) => {
    const map = {
      active: "#48BB78",
      completed: "#4299E1",
      cancelled: "#F56565",
      unknown: "#A0AEC0",
    };
    return map[status] || "#A0AEC0";
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderJourneyItem = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() =>
          navigation.getParent()?.navigate("JourneyDetail", { journey: item })
        }
      >
        {/* STATUS + DATE */}
        <View style={styles.rowBetween}>
          <View style={styles.row}>
            <Text style={[styles.statusDot, { color: getStatusColor(item.status) }]}>
              ●
            </Text>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>

          <Text style={styles.dateText}>{formatDate(item.startTimestamp)}</Text>
        </View>

        {/* ROUTE */}
        <Text style={styles.routeText}>
          {item.name}: {item.startAddress} → {item.endAddress}
        </Text>

        {/* DISTANCE + COST */}
        {item.status === "completed" && (
          <View style={styles.rowBetween}>
            <Text style={styles.distanceText}>
              Distance: {item.calculatedDistance.toFixed(2)} km
            </Text>
            <Text style={styles.costText}>
              Cost: ₹ {(item.calculatedDistance * 8).toFixed(2)}
            </Text>
          </View>
        )}

        {/* ACTIVE MESSAGE */}
        {item.status === "active" && (
          <Text style={styles.activeText}>
            Journey in progress since {formatDate(item.startTimestamp)}
          </Text>
        )}

        {/* ARROW */}
        <View style={styles.arrowContainer}>
          <Text style={styles.arrow}>›</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Journey History</Text>
      </View>

      {/* SEARCH BAR */}
      <View style={styles.searchBox}>
        <Text style={styles.searchLabel}>Search Journeys:</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, start or end location..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#A0AEC0"
        />
      </View>

      {/* LOADING */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#4299E1" />
          <Text style={styles.loadingText}>Loading journeys...</Text>
        </View>
      ) : filteredJourneys.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyEmoji}>📄</Text>
          <Text style={styles.emptyTitle}>No journeys found</Text>
          <Text style={styles.emptySubtitle}>
            Start your first journey to see it here
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredJourneys}
          renderItem={renderJourneyItem}
          keyExtractor={(item) => item._id}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          contentContainerStyle={{ padding: 16 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7FAFC" },

  header: {
    backgroundColor: "#4299E1",
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#fff",
  },

  searchBox: {
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  searchLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    color: "#4A5568",
  },
  searchInput: {
    borderWidth: 1,
    borderColor: "#CBD5E0",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: "#2D3748",
  },

  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 16, fontSize: 16, color: "#718096" },

  emptyEmoji: { fontSize: 60, marginBottom: 10 },
  emptyTitle: { fontSize: 20, fontWeight: "700", color: "#2D3748" },
  emptySubtitle: {
    fontSize: 14,
    color: "#718096",
    marginTop: 6,
    textAlign: "center",
    paddingHorizontal: 20,
  },

  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    flexDirection: "column",
    position: "relative",
  },

  row: { flexDirection: "row", alignItems: "center" },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  statusDot: { fontSize: 12, marginRight: 6 },
  statusText: { fontSize: 13, fontWeight: "600" },

  dateText: { fontSize: 12, color: "#718096" },

  routeText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2D3748",
    marginBottom: 6,
  },

  distanceText: { fontSize: 14, color: "#4A5568" },
  costText: { fontSize: 14, color: "#38A169", fontWeight: "600" },

  activeText: {
    marginTop: 4,
    fontSize: 14,
    color: "#48BB78",
    fontStyle: "italic",
  },

  arrowContainer: {
    position: "absolute",
    right: 12,
    top: "50%",
  },
  arrow: { fontSize: 22, color: "#CBD5E0", fontWeight: "bold" },
});

export default JourneyHistoryScreen;
