import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React from "react";
import {
    Alert,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { ThemedText } from "../components/ThemedText";
import { useTheme } from "../hooks/useTheme";

export default function ConnectScreen() {
  const theme = useTheme();
  const openCamera = async () => {
    const res = await ImagePicker.launchCameraAsync({
      quality: 1,
    });

    if (!res.canceled) {
      Alert.alert(
        "QR Scan Placeholder",
        "Camera opened. QR processing will be added later."
      );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* TITLE */}
      <ThemedText style={styles.title}>Connect with Web UI</ThemedText>
      <ThemedText style={styles.subtitle}>
        Sync invoices with your desktop dashboard
      </ThemedText>

      {/* PAIRING CODE */}
      <View style={styles.section}>
        <ThemedText style={styles.label}>Enter Pairing Code</ThemedText>

        <TextInput
            style={[
                styles.input,
                {
                borderColor: theme.border,
                color: theme.text,
                backgroundColor: theme.background,
                },
            ]}
          placeholder="XXXX-XXXX"
          placeholderTextColor="#9ca3af"
        />

        <TouchableOpacity
          style={styles.connectButton}
          onPress={() =>
            Alert.alert(
              "Connect Placeholder",
              "Will connect to PC session later."
            )
          }
        >
          <ThemedText style={styles.connectText}>Connect Account</ThemedText>
        </TouchableOpacity>
      </View>

      {/* QR SCAN */}
      <View style={styles.section}>
        <ThemedText style={styles.label}>Or Scan QR Code</ThemedText>

        <TouchableOpacity style={styles.qrButton} onPress={openCamera}>
          <Ionicons name="qr-code-outline" size={32} color="white" />
          <ThemedText style={styles.qrText}>Scan QR Code</ThemedText>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    marginTop: 40,
  },

  subtitle: {
    color: "#6b7280",
    marginTop: 4,
    marginBottom: 30,
  },

  section: {
    marginBottom: 30,
  },

  label: {
    fontWeight: "600",
    marginBottom: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },

  connectButton: {
    backgroundColor: "black",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  connectText: {
    color: "white",
    fontWeight: "600",
  },

  qrButton: {
    backgroundColor: "black",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },

  qrText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
});