// @expo-router-ignore
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import * as MediaLibrary from "expo-media-library";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useState } from "react";
import { Alert, Animated, BackHandler, Image, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import ImageViewer from "react-native-image-zoom-viewer";
import Modal from "react-native-modal";
import WiloLogo from "../../assets/logos/WiloLogo";
import { sampleInvoices } from "../../assets/samples/sampleInvoices";
import { Field, InvoiceFields, ProductField } from "../../components/InvoiceFields";
import { ThemedText } from "../../components/ThemedText";
import { useTheme } from "../../hooks/useTheme";
import { useInvoiceStore } from "../../store/invoiceStore";
/* ---------- TYPES ---------- */

type DetailField = {
  label: string;
  value: string;
};

const invoiceImages: Record<string, any> = {
  "sample-1": require("../../assets/samples/WhatsApp Image 2026-03-11 at 5.14.18 PM.jpeg"),
  "sample-2": require("../../assets/samples/WhatsApp Image 2026-03-11 at 5.14.19 PM.jpeg"),
  "sample-3": require("../../assets/samples/WhatsApp Image 2026-03-11 at 5.14.20 PM.jpeg"),
  "sample-4": require("../../assets/samples/WhatsApp Image 2026-03-11 at 5.14.22 PM.jpeg"),
  "sample-5": require("../../assets/samples/WhatsApp Image 2026-03-11 at 5.14.50 PM.jpeg"),
};

/* ---------- MAIN SCREEN ---------- */

export default function InvoiceDetailScreen() {
    const theme = useTheme();
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const deleteInvoiceFromStore = useInvoiceStore((s) => s.deleteInvoice);
    const storeInvoices = useInvoiceStore((s) => s.invoices);
    const invoice =
      storeInvoices.find((inv) => inv.id === id) ||
      sampleInvoices.find((inv) => inv.id === id);
    const imageSource = invoice?.id ? invoiceImages[invoice.id] : null;

    const viewerImages = imageSource
      ? [{ url: "", props: { source: imageSource } }]
      : [];
    const [viewerVisible, setViewerVisible] = useState(false);

    const [status, setStatus] = useState("Draft");
    const [amount, setAmount] = useState(0);
    // Provider details
    const [providerFields, setProviderFields] = useState<Field[]>([
    { label: "Name", value: invoice?.provider?.name || "" },
    { label: "Address", value: invoice?.provider?.address || "" },
    { label: "City", value: invoice?.provider?.city || "" },
    { label: "State", value: invoice?.provider?.state || "" },
    { label: "Country", value: invoice?.provider?.country || "" },
    { label: "Pincode", value: invoice?.provider?.pincode || "" },
    { label: "Contact No.", value: invoice?.provider?.contactNo || "" },
    { label: "PAN No.", value: invoice?.provider?.panNo || "" },
    { label: "GSTIN", value: invoice?.provider?.gstin || "" },
    { label: "CIN No.", value: invoice?.provider?.cinNo || "" },
    { label: "TAN", value: invoice?.provider?.tan || "" },
    { label: "Email", value: invoice?.provider?.email || "" },
    { label: "Bank Name", value: invoice?.provider?.bankDetails?.bankName || "" },
    { label: "Account No.", value: invoice?.provider?.bankDetails?.accountNo || "" },
    { label: "IFSC", value: invoice?.provider?.bankDetails?.ifscCode || "" },
    ]);

    // Receiver details
    const [receiverFields, setReceiverFields] = useState<Field[]>([
    { label: "Name", value: invoice?.receiver?.name || "" },
    { label: "Address", value: invoice?.receiver?.address || "" },
    { label: "City", value: invoice?.receiver?.city || "" },
    { label: "State", value: invoice?.receiver?.state || "" },
    { label: "Country", value: invoice?.receiver?.country || "" },
    { label: "Pincode", value: invoice?.receiver?.pincode || "" },
    { label: "Contact No.", value: invoice?.receiver?.contactNo || "" },
    { label: "PAN No.", value: invoice?.receiver?.panNo || "" },
    { label: "GSTIN", value: invoice?.receiver?.gstin || "" },
    { label: "CIN No.", value: invoice?.receiver?.cinNo || "" },
    { label: "TAN", value: invoice?.receiver?.tan || "" },
    { label: "Email", value: invoice?.receiver?.email || "" },
    ]);

    // Invoice details
    const [invoiceFields, setInvoiceFields] = useState<Field[]>([
    { label: "Invoice ID", value: invoice?.invoiceInfo?.invoiceId || "" },
    { label: "Invoice Date", value: invoice?.invoiceInfo?.invoiceDate || "" },
    { label: "Place of Supply", value: invoice?.invoiceInfo?.placeOfSupply || "" },
    { label: "Vendor Code", value: invoice?.invoiceInfo?.vendorCode || "" },
    { label: "Due Date", value: invoice?.invoiceInfo?.dueDate || "" },
    { label: "Order Number", value: invoice?.invoiceInfo?.orderNumber || "" },
    { label: "Transporter", value: invoice?.invoiceInfo?.transporter || "" },
    ]);

    // Products
    const [products, setProducts] = useState<ProductField[]>(invoice?.products || []);

    // Totals
    const [totals, setTotals] = useState<Field[]>([
    { label: "Overall CGST", value: invoice?.totals?.overallCgst.toString() || "0" },
    { label: "Overall SGST", value: invoice?.totals?.overallSgst.toString() || "0" },
    { label: "Overall Total Amount", value: invoice?.totals?.overallTotalAmount.toString() || "0" },
    ]);

    useFocusEffect(
    React.useCallback(() => {
        const onBackPress = () => {
        router.replace("/invoices"); // go to invoices without stacking
        return true; // prevent default behavior
        };

        const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
        );

        return () => subscription.remove(); // cleanup on blur
    }, [router])
    );
    React.useEffect(() => {
    if (!invoice) return;

    setStatus(invoice.status);
    setAmount(invoice.amount);
    }, [invoice]);

  /* ---------- SUBMIT ANIMATION ---------- */

  const [anim] = useState(new Animated.Value(0));

  const submitInvoice = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Alert.alert(
      "Submitting Invoice",
      "Placeholder: this will send invoice to connected PC."
    );
  };

  const spin = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

    const deleteInvoice = () => {
    if (!invoice) return;

    Alert.alert("Delete Invoice", "Are you sure?", [
        { text: "Cancel", style: "cancel" },
        {
        text: "Delete",
        style: "destructive",
        onPress: () => {
            deleteInvoiceFromStore(invoice.id);
            router.replace("/invoices");
        },
        },
    ]);
    };

  return (
    <>
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}
    contentContainerStyle={{ paddingTop: 20, paddingBottom: 40 }}>
      {/* AMOUNT */}
      <ThemedText style={styles.amount}>₹{amount.toLocaleString()}</ThemedText>
      <ThemedText style={styles.status}>{status}</ThemedText>

      {/* IMAGE */}
      <View style={[styles.imageBox, { backgroundColor: theme.background }]}>
        {invoice?.id && invoiceImages[invoice.id] ? (
          <TouchableOpacity onPress={() => setViewerVisible(true)}>
            <Image source={invoiceImages[invoice.id]} style={styles.image} />
          </TouchableOpacity>
        ) : (
          <WiloLogo width="100%" height={200} />
        )}
      </View>

      {/* DETAILS */}
      <InvoiceFields
        providerFields={[{ title: "Provider Details", fields: providerFields.map(f => ({ ...f })) }]}
        receiverFields={[{ title: "Receiver Details", fields: receiverFields.map(f => ({ ...f })) }]}
        invoiceFields={[{ title: "Invoice Details", fields: invoiceFields.map(f => ({ ...f })) }]}
        products={products}
        totals={totals}
        onUpdateChapter={(chapterIndex, fieldIndex, value, type) => {
            if (type === "provider") {
                const updated = providerFields.map((f, i) =>
                    i === fieldIndex ? { ...f, value: value } : f
                );
                setProviderFields(updated);
            } else if (type === "receiver") {
                const updated = receiverFields.map((f, i) =>
                    i === fieldIndex ? { ...f, value: value } : f
                );
                setReceiverFields(updated);
            } else if (type === "invoice") {
                const updated = invoiceFields.map((f, i) =>
                    i === fieldIndex ? { ...f, value: value } : f
                );
                setInvoiceFields(updated);
            }
        }}
        onUpdateProduct={(index, field, value) => {
            const updated = [...products];
            updated[index][field] = value;
            setProducts(updated);
        }}
        onAddProduct={() => {
            setProducts((prev) => [
            ...prev,
            {
                itemNo: prev.length + 1,
                itemCode: "",
                description: "",
                hsnSac: "",
                qty: "",
                rate: "",
                totalBaseValue: "",
                cgstRate: "",
                cgstValue: "",
                sgstRate: "",
                sgstValue: "",
                totalGst: "",
                totalAmount: "",
            },
            ]);
        }}
        />

      {/* ACTION BUTTONS */}
      <View style={styles.buttonRow}>
        <TouchableOpacity style={[styles.deleteBtn,{ borderColor: theme.border }]} onPress={deleteInvoice}>
          <ThemedText style={styles.deleteText}>Delete</ThemedText>
        </TouchableOpacity>

        <TouchableOpacity style={styles.submitBtn} onPress={submitInvoice}>
          <Animated.View style={{ transform: [{ rotate: spin }] }}>
            <Ionicons name="sync" size={18} color="white" />
          </Animated.View>

          <ThemedText style={styles.submitText}>Submit Invoice</ThemedText>
        </TouchableOpacity>
      </View>
    </ScrollView>
      <Modal isVisible={viewerVisible} style={{ margin: 0 }}>
    <ImageViewer
      imageUrls={viewerImages}
      enableSwipeDown
      onSwipeDown={() => setViewerVisible(false)}
      saveToLocalByLongPress={false}
    />

    <View
      style={{
        position: "absolute",
        bottom: 40,
        width: "100%",
        flexDirection: "row",
        justifyContent: "space-around",
      }}
    >
      <TouchableOpacity
        onPress={async () => {
          if (!imageSource) return;
          await Sharing.shareAsync(imageSource);
        }}
      >
        <Ionicons name="share-outline" size={28} color="white" />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={async () => {
          if (!imageSource) return;

          const { status } = await MediaLibrary.requestPermissionsAsync();

          if (status !== "granted") {
            Alert.alert("Permission needed", "Allow media access to save invoices.");
            return;
          }

          const asset = await MediaLibrary.createAssetAsync(imageSource);
          await MediaLibrary.createAlbumAsync("Invoices", asset, false);

          Alert.alert("Saved", "Image saved to gallery.");
        }}
      >
        <Ionicons name="download-outline" size={28} color="white" />
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setViewerVisible(false)}>
        <Ionicons name="close" size={28} color="white" />
      </TouchableOpacity>
    </View>
  </Modal>
  </>
  );
}

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
  },

  amount: {
    fontSize: 34,
    fontWeight: "700",
    textAlign: "center",
  },

  status: {
    textAlign: "center",
    color: "#6b7280",
    marginBottom: 20,
  },

  imageBox: {
    backgroundColor: "#f3f4f6",
    borderRadius: 12,
    padding: 10,
    marginBottom: 20,
  },

  image: {
    width: "100%",
    height: 200,
    resizeMode: "contain",
  },

  detailsBox: {
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    padding: 10,
  },

  fieldRow: {
    marginBottom: 12,
  },

  fieldLabel: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 4,
  },

  fieldInput: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    padding: 8,
  },

  buttonRow: {
    flexDirection: "row",
    marginTop: 25,
    justifyContent: "space-between",
  },

  deleteBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#d1d5db",
    padding: 14,
    borderRadius: 10,
    marginRight: 10,
    alignItems: "center",
  },

  deleteText: {
    color: "#374151",
  },

  submitBtn: {
    flex: 1,
    backgroundColor: "black",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },

  submitText: {
    color: "#fff",
    fontWeight: "600",
  },
});