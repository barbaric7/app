import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { ThemedText } from "../components/ThemedText";
import { useTheme } from "../hooks/useTheme";

export default function HomeScreen() {
  const theme = useTheme();
  const [menuVisible, setMenuVisible] = useState(false);
  const router = useRouter();

  const openPickerMenu = async () => {
    // mimic android "choose source" menu
    const choice = await new Promise<"camera" | "gallery" | "files" | null>(
      (resolve) => {
        setPickerModal(true);
        pickerResolve.current = resolve;
      }
    );

    if (choice === "camera") {
      const res = await ImagePicker.launchCameraAsync({
        quality: 1,
      });
      console.log(res);
    }

    if (choice === "gallery") {
      const res = await ImagePicker.launchImageLibraryAsync({
        quality: 1,
      });
      console.log(res);
    }

    if (choice === "files") {
      const res = await DocumentPicker.getDocumentAsync({});
      console.log(res);
    }
  };

  const [pickerModal, setPickerModal] = useState(false);
  const pickerResolve = React.useRef<any>(null);

  const choose = (type: "camera" | "gallery" | "files") => {
    setPickerModal(false);
    pickerResolve.current(type);
  };

  const recentInvoices: any[] = []; // empty placeholder

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Capture Invoice */}
      <TouchableOpacity style={styles.captureCard} onPress={openPickerMenu}>
        <Ionicons name="camera-outline" size={32} color="white" />
        <Text style={styles.captureTitle}>Capture Invoice</Text>
        <Text style={styles.captureSubtitle}>Scan receipt or upload file</Text>
      </TouchableOpacity>

      {/* Recent Invoices */}
      <View style={styles.sectionHeader}>
        <ThemedText style={styles.sectionTitle}>Recent Invoices</ThemedText>
      </View>

      <FlatList
        data={recentInvoices}
        keyExtractor={(item) => item.id}
        renderItem={() => null}
        ListEmptyComponent={
          <ThemedText style={{ marginTop: 20 }}>
            No invoices scanned yet
          </ThemedText>
        }
      />

      {/* Profile Sidebar */}
      <Modal transparent visible={menuVisible} animationType="slide">
        <Pressable
          style={styles.overlay}
          onPress={() => setMenuVisible(false)}
        />

        <View style={[styles.sidebar, { backgroundColor: theme.background }]}>
          <Text style={styles.menuTitle}>Account</Text>

          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="person-outline" size={20} />
            <Text style={styles.menuText}>Account Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="mail-outline" size={20} />
            <Text style={styles.menuText}>Email</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="color-palette-outline" size={20} />
            <Text style={styles.menuText}>Theme</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="information-circle-outline" size={20} />
            <Text style={styles.menuText}>About App</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              setMenuVisible(false);
              router.push("/settings");
            }}
          >
            <Ionicons name="settings-outline" size={20} />
            <Text style={styles.menuText}>Settings</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Capture Source Picker */}
      <Modal transparent visible={pickerModal} animationType="fade">
        <Pressable
          style={styles.overlay}
          onPress={() => setPickerModal(false)}
        />

        <View style={[styles.pickerMenu, { backgroundColor: theme.background }]}>
          <TouchableOpacity
            style={styles.pickerItem}
            onPress={() => choose("camera")}
          >
            <Ionicons name="camera-outline" size={20} color={theme.text} />
            <ThemedText style={styles.menuText}>Camera</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.pickerItem}
            onPress={() => choose("gallery")}
          >
            <Ionicons name="images-outline" size={20} color={theme.text} />
            <ThemedText style={styles.menuText}>Gallery</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.pickerItem}
            onPress={() => choose("files")}
          >
            <Ionicons name="document-outline" size={20} color={theme.text} />
            <ThemedText style={styles.menuText}>Files</ThemedText>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 40,
  },

  logo: {
    width: 110,
    height: 40,
    resizeMode: "contain",
  },

  captureCard: {
    marginTop: 30,
    backgroundColor: "#000",
    padding: 30,
    borderRadius: 14,
    alignItems: "center",
  },

  captureTitle: {
    color: "white",
    fontSize: 18,
    marginTop: 10,
    fontWeight: "600",
  },

  captureSubtitle: {
    color: "#ccc",
    marginTop: 4,
  },

  sectionHeader: {
    marginTop: 30,
    marginBottom: 10,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  sidebar: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: 260,
    backgroundColor: "white",
    padding: 20,
  },

  menuTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 20,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 10,
  },

  menuText: {
    fontSize: 16,
  },

  pickerMenu: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "white",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  pickerItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    gap: 10,
  },
});