/**
 * Expense History Screen
 * Displays all expenses submitted by the logged-in user with filtering by status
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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { expenseAPI } from "../services/api";

const ExpenseHistoryScreen = ({ navigation }) => {
  const [expenses, setExpenses] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all"); // all, pending, approved, rejected

  useEffect(() => {
    fetchExpenses();
  }, []);

  useEffect(() => {
    applyStatusFilter();
  }, [expenses, statusFilter]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);

      // Fetch all expenses for the logged-in user
      const response = await expenseAPI.getExpenses({
        limit: 100,
        page: 1,
      });

      let expenseList =
        response?.data?.expenses ||
        response?.data?.data?.expenses ||
        response?.expenses ||
        [];

      // Clean and sanitize expense data
      const cleaned = expenseList.map((exp) => ({
        _id: exp._id || Math.random().toString(),
        date: exp.date || new Date(),
        type: exp.type || "other",
        description: exp.description || "",
        amount: Number(exp.amount || 0),
        approvedAmount: exp.approvedAmount ? Number(exp.approvedAmount) : null,
        status: exp.status || "pending",
        category: exp.category || "",
        adminNotes: exp.adminNotes || "",
        approvalDate: exp.approvalDate || null,
        submittedAt: exp.submittedAt || exp.createdAt || new Date(),
        // Journey-specific fields
        journeyStart: exp.journeyStart,
        journeyEnd: exp.journeyEnd,
        systemDistance: exp.systemDistance ? Number(exp.systemDistance) : null,
        manualDistance: exp.manualDistance ? Number(exp.manualDistance) : null,
        adminDistance: exp.adminDistance ? Number(exp.adminDistance) : null,
        distanceRate: exp.distanceRate ? Number(exp.distanceRate) : null,
        gpsOffline: exp.gpsOffline || false,
        // Balance deduction info
        balanceDeducted: exp.approvedAmount ? Number(exp.approvedAmount) : 0,
      }));

      // Sort by date (newest first)
      cleaned.sort((a, b) => new Date(b.date) - new Date(a.date));

      setExpenses(cleaned);
    } catch (error) {
      console.error("Error fetching expenses:", error);
      Alert.alert("Error", "Failed to load expense history.");
      setExpenses([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const applyStatusFilter = () => {
    if (statusFilter === "all") {
      setFilteredExpenses(expenses);
      return;
    }

    const filtered = expenses.filter((exp) => exp.status === statusFilter);
    setFilteredExpenses(filtered);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchExpenses();
  };

  const getStatusColor = (status) => {
    const map = {
      pending: "#ECC94B", // Yellow
      approved: "#48BB78", // Green
      rejected: "#F56565", // Red
    };
    return map[status] || "#A0AEC0";
  };

  const getStatusIcon = (status) => {
    const map = {
      pending: "time-outline",
      approved: "checkmark-circle-outline",
      rejected: "close-circle-outline",
    };
    return map[status] || "help-circle-outline";
  };

  const getTypeIcon = (type) => {
    const map = {
      journey: "navigate",
      food: "restaurant",
      accessories: "briefcase",
      other: "receipt",
    };
    return map[type] || "receipt";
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

  const formatCurrency = (amount) => {
    return `₹${Number(amount).toFixed(2)}`;
  };

  const renderExpenseItem = ({ item }) => {
    const isJourney = item.type === "journey";
    const distance = item.adminDistance || item.manualDistance || item.systemDistance;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('ExpenseDetail', { expense: item })}
      >
        {/* Header: Type Icon + Status Badge */}
        <View style={styles.cardHeader}>
          <View style={styles.typeContainer}>
            <Ionicons
              name={getTypeIcon(item.type)}
              size={20}
              color="#4299E1"
              style={styles.typeIcon}
            />
            <Text style={styles.typeText}>
              {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
            </Text>
          </View>

          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Ionicons
              name={getStatusIcon(item.status)}
              size={14}
              color="#FFFFFF"
              style={styles.statusIcon}
            />
            <Text style={styles.statusText}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
        </View>

        {/* Date */}
        <Text style={styles.dateText}>{formatDate(item.date)}</Text>

        {/* Description or Journey Route */}
        {isJourney ? (
          <View style={styles.journeyInfo}>
            <Text style={styles.routeText}>
              {item.journeyStart?.address || "Unknown"} → {item.journeyEnd?.address || "Unknown"}
            </Text>
            {distance && (
              <Text style={styles.distanceText}>
                Distance: {distance.toFixed(2)} km
              </Text>
            )}
            {item.gpsOffline && (
              <View style={styles.gpsOfflineTag}>
                <Ionicons name="warning-outline" size={12} color="#F56565" />
                <Text style={styles.gpsOfflineText}>GPS Offline</Text>
              </View>
            )}
          </View>
        ) : (
          <Text style={styles.descriptionText} numberOfLines={2}>
            {item.description || item.category || "No description"}
          </Text>
        )}

        {/* Amount Information */}
        <View style={styles.amountContainer}>
          <View style={styles.amountRow}>
            <Text style={styles.amountLabel}>Submitted:</Text>
            <Text style={styles.amountValue}>{formatCurrency(item.amount)}</Text>
          </View>

          {item.status === "approved" && item.approvedAmount !== null && (
            <>
              <View style={styles.amountRow}>
                <Text style={styles.amountLabel}>Approved:</Text>
                <Text style={[styles.amountValue, styles.approvedAmount]}>
                  {formatCurrency(item.approvedAmount)}
                </Text>
              </View>
              <View style={styles.amountRow}>
                <Text style={styles.amountLabel}>Balance Deducted:</Text>
                <Text style={[styles.amountValue, styles.deductedAmount]}>
                  {formatCurrency(item.balanceDeducted)}
                </Text>
              </View>
            </>
          )}
        </View>

        {/* Admin Notes */}
        {item.adminNotes && (
          <View style={styles.notesContainer}>
            <Text style={styles.notesLabel}>Admin Notes:</Text>
            <Text style={styles.notesText}>{item.adminNotes}</Text>
          </View>
        )}

        {/* Approval/Rejection Date */}
        {item.approvalDate && (
          <Text style={styles.approvalDateText}>
            {item.status === "approved" ? "Approved" : "Rejected"} on:{" "}
            {formatDate(item.approvalDate)}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  const renderFilterButton = (filter, label) => {
    const isActive = statusFilter === filter;
    return (
      <TouchableOpacity
        style={[styles.filterButton, isActive && styles.filterButtonActive]}
        onPress={() => setStatusFilter(filter)}
      >
        <Text style={[styles.filterButtonText, isActive && styles.filterButtonTextActive]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        {renderFilterButton("all", "All")}
        {renderFilterButton("pending", "Pending")}
        {renderFilterButton("approved", "Approved")}
        {renderFilterButton("rejected", "Rejected")}
      </View>

      {/* Loading State */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#4299E1" />
          <Text style={styles.loadingText}>Loading expenses...</Text>
        </View>
      ) : filteredExpenses.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyEmoji}>💰</Text>
          <Text style={styles.emptyTitle}>No expenses found</Text>
          <Text style={styles.emptySubtitle}>
            {statusFilter === "all"
              ? "Submit your first expense to see it here"
              : `No ${statusFilter} expenses found`}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredExpenses}
          renderItem={renderExpenseItem}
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

  filterContainer: {
    flexDirection: "row",
    padding: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#F7FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
  },
  filterButtonActive: {
    backgroundColor: "#4299E1",
    borderColor: "#4299E1",
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4A5568",
  },
  filterButtonTextActive: {
    color: "#FFFFFF",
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
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  typeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  typeIcon: {
    marginRight: 6,
  },
  typeText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#2D3748",
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusIcon: {
    marginRight: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  dateText: {
    fontSize: 12,
    color: "#718096",
    marginBottom: 8,
  },

  journeyInfo: {
    marginBottom: 12,
  },
  routeText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#2D3748",
    marginBottom: 4,
  },
  distanceText: {
    fontSize: 13,
    color: "#4A5568",
    marginBottom: 4,
  },
  gpsOfflineTag: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  gpsOfflineText: {
    fontSize: 12,
    color: "#F56565",
    marginLeft: 4,
    fontStyle: "italic",
  },

  descriptionText: {
    fontSize: 14,
    color: "#4A5568",
    marginBottom: 12,
  },

  amountContainer: {
    backgroundColor: "#F7FAFC",
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  amountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  amountLabel: {
    fontSize: 13,
    color: "#4A5568",
    fontWeight: "500",
  },
  amountValue: {
    fontSize: 13,
    color: "#2D3748",
    fontWeight: "600",
  },
  approvedAmount: {
    color: "#48BB78",
  },
  deductedAmount: {
    color: "#4299E1",
  },

  notesContainer: {
    backgroundColor: "#FFF5E6",
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#ECC94B",
    marginBottom: 8,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#744210",
    marginBottom: 4,
  },
  notesText: {
    fontSize: 13,
    color: "#744210",
  },

  approvalDateText: {
    fontSize: 12,
    color: "#718096",
    fontStyle: "italic",
  },
});

export default ExpenseHistoryScreen;

