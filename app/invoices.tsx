import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ThemedText } from "../components/ThemedText";
import { useTheme } from "../hooks/useTheme";
import { useInvoiceStore } from "../store/invoiceStore";

/* ---------- TYPES ---------- */

type InvoiceStatus =
  | "Paid"
  | "Processing"
  | "Draft"
  | "Rejected"
  | "Outgoing"
  | "Incoming";

type Invoice = {
  id: string;
  title: string;
  amount: number;
  date: Date;
  status: InvoiceStatus;
  direction: "outgoing" | "incoming";
};

/* ---------- TEXT FADING ---------- */

function FadeText({ children, style, width = 160 }: any) {
  const theme = useTheme();

  return (
    <View style={{ width, position: "relative" }}>
      <Text numberOfLines={1} style={style}>
        {children}
      </Text>

      {/* Fade overlay */}
      <LinearGradient
        colors={["transparent", theme.background]}
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          bottom: 0,
          width: 30,
        }}
      />
    </View>
  );
}
/* ---------- STATUS ICONS ---------- */

function StatusIcon({ status }: { status: InvoiceStatus }) {
  if (status === "Paid")
    return <Ionicons name="checkmark-circle" size={20} color="#22c55e" />;

  if (status === "Processing")
    return <Ionicons name="time-outline" size={20} color="#eab308" />;

  if (status === "Draft")
    return <Ionicons name="document-outline" size={20} color="#9ca3af" />;

  if (status === "Rejected")
    return <Ionicons name="close-circle" size={20} color="#ef4444" />;

  return null;
}

/* ---------- INVOICE ITEM ---------- */

function InvoiceItem({ item }: { item: Invoice }) {
  const theme = useTheme();
  const router = useRouter();

  const arrow = item.direction === "outgoing" ? "arrow-up" : "arrow-down";

  return (
    <TouchableOpacity
      style={[styles.invoiceItem,{ borderColor: theme.border }]}
      onPress={() => router.push(`/invoice/${item.id}`)}
    >
      <View style={styles.leftRow}>
        <StatusIcon status={item.status} />

        <View style={{ marginLeft: 10 }}>
            <FadeText style={[styles.invoiceTitle,{ color: theme.text }]}>
            {item.title}
            </FadeText>
            <Text style={styles.subtitle}>
            {new Date(item.date).toDateString()} • {item.id} •
            <Ionicons name={arrow} size={14} />
          </Text>
        </View>
      </View>

      <View style={{ alignItems: "flex-end" }}>
        <FadeText style={[styles.amount,{ color: theme.text }]}>
  ₹{item.amount.toLocaleString()}
</FadeText>
        <Text style={styles.statusText}>
  {item.status}
</Text>
      </View>
    </TouchableOpacity>
  );
}

/* ---------- SUMMARY MODAL ---------- */
function SummaryModal({
  visible,
  close,
  invoices,
}: {
  visible: boolean;
  close: () => void;
  invoices: Invoice[];
}) {
  const totalAmount = invoices.reduce((a, b) => a + b.amount, 0);
  const theme = useTheme();

  return (
    <Modal transparent visible={visible} animationType="fade">
      <Pressable style={styles.overlay} onPress={close} />

      <View
        style={[styles.summaryModal, { backgroundColor: theme.background }]}
      >
        <ThemedText style={styles.summaryTitle}>
          Invoice Summary
        </ThemedText>

        <View style={styles.metric}>
          <ThemedText>Total Invoices</ThemedText>
          <ThemedText>{invoices.length}</ThemedText>
        </View>

        <View style={styles.metric}>
          <ThemedText>Total Transaction Amount</ThemedText>
          <ThemedText>₹{totalAmount.toLocaleString()}</ThemedText>
        </View>

        <ThemedText style={{ marginTop: 10 }}>
          More metrics can be added here modularly.
        </ThemedText>
      </View>
    </Modal>
  );
}

/* ---------- MAIN SCREEN ---------- */

export default function InvoicesScreen() {
  const invoices = useInvoiceStore((s) => s.invoices);
  const theme = useTheme();

  const [filter, setFilter] = useState<InvoiceStatus | "All">("All");
  const [summaryVisible, setSummaryVisible] = useState(false);

  const filteredInvoices = useMemo(() => {
    if (filter === "All") return invoices;

    if (filter === "Outgoing")
      return invoices.filter((i) => i.direction === "outgoing");

    if (filter === "Incoming")
      return invoices.filter((i) => i.direction === "incoming");

    return invoices.filter((i) => i.status === filter);
  }, [filter, invoices]);

  const filters: (InvoiceStatus | "All")[] = [
    "All",
    "Paid",
    "Processing",
    "Draft",
    "Rejected",
    "Outgoing",
    "Incoming",
  ];

  return (
    <View style={[styles.container,{ backgroundColor: theme.background }]}>
      {/* SUMMARY */}
      <TouchableOpacity
        style={[
        styles.summaryBox,
        { backgroundColor: theme.card },
        ]}
        onPress={() => setSummaryVisible(true)}
      >
        <Text style={[styles.summaryLabel, { color: theme.text }]}>Total Invoices</Text>
        <ThemedText style={styles.summaryValue}>{filteredInvoices.length}</ThemedText>
      </TouchableOpacity>

      {/* FILTERS */}
      <View style={styles.filterRow}>
        <FlatList
          horizontal
          data={filters}
          keyExtractor={(i) => i}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterButton,
                { backgroundColor: theme.filterBg },
                filter === item && { backgroundColor: theme.filterActiveBg },
              ]}
              onPress={() => setFilter(item)}
            >
              <Text
                style={{
                  color: filter === item
                    ? theme.filterActiveText
                    : theme.filterText
                }}
              >
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* INVOICE LIST */}
      <FlatList
        data={filteredInvoices}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <InvoiceItem item={item} />}
      />

      <SummaryModal
        visible={summaryVisible}
        close={() => setSummaryVisible(false)}
        invoices={filteredInvoices}
      />
    </View>
  );
}

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },

  summaryBox: {
    backgroundColor: "#f3f4f6",
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },

  summaryLabel: {
    color: "#6b7280",
  },

  summaryValue: {
    fontSize: 24,
    fontWeight: "600",
  },

  filterRow: {
    marginBottom: 15,
  },

  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginRight: 8,
  },

  invoiceItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },

  leftRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  invoiceTitle: {
    fontWeight: "600",
  },

  subtitle: {
    color: "#6b7280",
    fontSize: 12,
  },

  amount: {
    fontWeight: "600",
  },

  statusText: {
    fontSize: 12,
    color: "#6b7280",
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  summaryModal: {
    position: "absolute",
    top: "30%",
    left: 20,
    right: 20,
    backgroundColor: "white",
    padding: 20,
    borderRadius: 14,
  },

  summaryTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 15,
  },

  metric: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
});