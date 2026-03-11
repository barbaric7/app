import React from "react";
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import { useTheme } from "../hooks/useTheme";
import { ThemedText } from "./ThemedText";

export type Field = {
  label: string;
  value: string;
};

const providerFields: Chapter[] = [
  {
    title: "Provider Details",
    fields: [
      { label: "Name", value: "" },
      { label: "Address", value: "" },
      { label: "City", value: "" },
      { label: "State", value: "" },
      { label: "Country", value: "" },
      { label: "Pincode", value: "" },
      { label: "Contact No.", value: "" },
      { label: "PAN No.", value: "" },
      { label: "GSTIN", value: "" },
      { label: "CIN No.", value: "" },
      { label: "TAN", value: "" },
      { label: "Email", value: "" },
      { label: "Bank Name", value: "" },
      { label: "Account No.", value: "" },
      { label: "IFSC Code", value: "" },
    ],
  },
];

const receiverFields: Chapter[] = [
  {
    title: "Receiver Details",
    fields: [
      { label: "Name", value: "" },
      { label: "Address", value: "" },
      { label: "City", value: "" },
      { label: "State", value: "" },
      { label: "Country", value: "" },
      { label: "Pincode", value: "" },
      { label: "Contact No.", value: "" },
      { label: "PAN No.", value: "" },
      { label: "GSTIN", value: "" },
      { label: "CIN No.", value: "" },
      { label: "TAN", value: "" },
      { label: "Email", value: "" },
    ],
  },
];

const invoiceFields: Chapter[] = [
  {
    title: "Invoice Details",
    fields: [
      { label: "Invoice ID", value: "" },
      { label: "Date of Invoice", value: "" },
      { label: "Place of Supply", value: "" },
      { label: "Vendor Code", value: "" },
      { label: "Due Date", value: "" },
      { label: "Order Number", value: "" },
      { label: "Transporter", value: "" },
    ],
  },
];

export type ProductField = {
  itemNo: number;
  itemCode: string;
  description: string;
  hsnSac: string;
  qty: string;
  rate: string;
  totalBaseValue: string;
  cgstRate: string;
  cgstValue: string;
  sgstRate: string;
  sgstValue: string;
  totalGst: string;
  totalAmount: string;
};

const products: ProductField[] = [
  {
    itemNo: 1,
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
];

const totals: Field[] = [
  { label: "Overall CGST", value: "" },
  { label: "Overall SGST", value: "" },
  { label: "Overall Total Amount", value: "" },
];

export type Chapter = {
  title: string;
  fields: Field[];
};

type Props = {
  providerFields: Chapter[];
  receiverFields: Chapter[];
  invoiceFields: Chapter[];
  products: ProductField[];
  totals: Field[];
  invoiceImage?: string;
  onUpdateChapter: (chapterIndex: number, fieldIndex: number, value: string, type: "provider" | "receiver" | "invoice") => void;
  onUpdateProduct: (productIndex: number, field: keyof ProductField, value: string) => void;
  onAddProduct: () => void;
};

export const InvoiceFields: React.FC<Props> = ({
  providerFields,
  receiverFields,
  invoiceFields,
  products,
  totals,
  onUpdateChapter,
  onUpdateProduct,
  onAddProduct,
}) => {
  const theme = useTheme();

  const renderChapter = (chapter: Chapter, chapterIndex: number, type: "provider" | "receiver" | "invoice") => {
    return (
      <View key={chapter.title} style={[styles.chapterBox, { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 }]}>
        <ThemedText style={styles.chapterTitle}>{chapter.title}</ThemedText>
        {chapter.fields.map((field, i) => (
          <View key={field.label} style={styles.fieldRow}>
            <ThemedText style={styles.fieldLabel}>{field.label}</ThemedText>
            <TextInput
              value={field.value}
              onChangeText={(v) => onUpdateChapter(chapterIndex, i, v, type)}
              style={[
                styles.fieldInput,
                { borderColor: theme.border, backgroundColor: theme.background, color: theme.text },
              ]}
            />
          </View>
        ))}
      </View>
    );
  };

  return (
    <ScrollView>
      {/* Provider */}
      {providerFields.map((chapter, idx) => renderChapter(chapter, idx, "provider"))}

      {/* Receiver */}
      {receiverFields.map((chapter, idx) => renderChapter(chapter, idx, "receiver"))}

      {/* Invoice Details */}
      {invoiceFields.map((chapter, idx) => renderChapter(chapter, idx, "invoice"))}

      {/* Products */}
      <View style={styles.chapterBox}>
        <ThemedText style={styles.chapterTitle}>Products</ThemedText>
        {products.map((p, idx) => (
          <View key={idx}style={[styles.productBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {Object.keys(p).map((key) => (
              <View key={key} style={styles.fieldRow}>
                <ThemedText style={styles.fieldLabel}>{key}</ThemedText>
                <TextInput
                  value={String(p[key as keyof ProductField])}
                  onChangeText={(v) => onUpdateProduct(idx, key as keyof ProductField, v)}
                  style={[
                    styles.fieldInput,
                    { borderColor: theme.border, backgroundColor: theme.background, color: theme.text },
                  ]}
                />
              </View>
            ))}
          </View>
        ))}
        <TouchableOpacity style={[styles.addBtn, { borderColor: theme.border }]} onPress={onAddProduct}>
          <ThemedText style={styles.addText}>+ Add Product</ThemedText>
        </TouchableOpacity>
      </View>

      {/* Totals */}
      <View style={[styles.chapterBox, { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 }]}>
        <ThemedText style={styles.chapterTitle}>Totals</ThemedText>
        {totals.map((field) => (
          <View key={field.label} style={styles.fieldRow}>
            <ThemedText style={styles.fieldLabel}>{field.label}</ThemedText>
            <TextInput
              value={field.value}
              editable={false}
              style={[
                styles.fieldInput,
                { borderColor: theme.border, backgroundColor: theme.background, color: theme.text },
              ]}
            />
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  chapterBox: {
    marginBottom: 20,
    padding: 10,
    borderRadius: 15,
  },
  chapterTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
  },
  fieldRow: {
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: 12,
    marginBottom: 4,
    color: "#6b7280",
  },
  fieldInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
  },
  productBox: {
    marginBottom: 15,
    padding: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
  },
  addBtn: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  addText: {
    fontWeight: "600",
  },
});