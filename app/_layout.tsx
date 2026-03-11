import { Ionicons } from "@expo/vector-icons";
import { Tabs, useRouter, useSegments } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import WiloLogo from "../assets/logos/WiloLogo";
import { ThemedText } from "../components/ThemedText";
import { useTheme } from "../hooks/useTheme";

export default function RootLayout() {
  const [menuVisible, setMenuVisible] = useState(false);
  const router = useRouter();
  const theme = useTheme();

  const segments = useSegments();
  const isInvoiceDetail = segments[0] === "invoice" && segments.length === 2;

  // sidebar animation
  const slideAnim = useRef(new Animated.Value(260)).current;

  const openMenu = () => {
    setMenuVisible(true);

    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 250,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  const closeMenu = () => {
    Animated.timing(slideAnim, {
      toValue: 260,
      duration: 250,
      easing: Easing.in(Easing.ease),
      useNativeDriver: true,
    }).start(() => setMenuVisible(false));
  };

  if (isInvoiceDetail) {
    return (
      <Tabs
        screenOptions={{
          tabBarStyle: { display: "none" },
          headerShown: false,
        }}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      {/* HEADER */}
      <View
        style={[
          styles.header,
          { backgroundColor: theme.header, borderBottomColor: theme.border },
        ]}
      >
        <WiloLogo width={110} height={40} />

        <TouchableOpacity onPress={openMenu}>
          <Ionicons name="person-circle-outline" size={34} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* MAIN TABS */}
      <Tabs
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: theme.tabBar,
            borderTopColor: theme.border,
          },
          tabBarActiveTintColor: theme.text,
          tabBarInactiveTintColor: "#777",

          tabBarIcon: ({ color, size }) => {
            let iconName: any;

            if (route.name === "index") iconName = "home-outline";
            else if (route.name === "invoices")
              iconName = "document-text-outline";
            else if (route.name === "connect") iconName = "link-outline";
            else if (route.name === "settings") iconName = "settings-outline";

            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tabs.Screen name="index" options={{ title: "Home" }} />

        <Tabs.Screen name="invoices" options={{ title: "Invoices" }} />

        <Tabs.Screen name="connect" options={{ title: "Connect" }} />

        <Tabs.Screen name="settings" options={{ title: "Settings" }} />

        {/* hide dynamic route */}
        <Tabs.Screen name="invoice/[id]" options={{ href: null }} />
      </Tabs>

      {/* SIDEBAR */}
      <Modal transparent visible={menuVisible} animationType="none">
        <Pressable
          style={[styles.overlay, { backgroundColor: theme.overlay }]}
          onPress={closeMenu}
        />

        <Animated.View
          style={[
            styles.sidebar,
            {
              backgroundColor: theme.background,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <ThemedText style={styles.menuTitle}>Account</ThemedText>

          <SidebarItem icon="person-outline" label="Account Settings" />
          <SidebarItem icon="mail-outline" label="Email" />
          <SidebarItem icon="color-palette-outline" label="Theme" />
          <SidebarItem icon="information-circle-outline" label="About App" />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              closeMenu();
              router.push("/settings");
            }}
          >
            <Ionicons name="settings-outline" size={20} color={theme.text} />
            <ThemedText style={styles.menuText}>Settings</ThemedText>
          </TouchableOpacity>
        </Animated.View>
      </Modal>
    </View>
  );
}

function SidebarItem({ icon, label }: { icon: string; label: string }) {
  const theme = useTheme();

  return (
    <TouchableOpacity style={styles.menuItem}>
      <Ionicons name={icon as any} size={20} color={theme.text} />
      <ThemedText style={styles.menuText}>{label}</ThemedText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 10,
    borderBottomWidth: 1,
    zIndex: 1000,
  },

  overlay: {
    flex: 1,
  },

  sidebar: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: 260,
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
});