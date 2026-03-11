import { Ionicons } from "@expo/vector-icons";
import { default as React } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  TouchableOpacity,
  View
} from "react-native";
import { ThemedText } from "../components/ThemedText";
import { useTheme } from "../hooks/useTheme";
import { useThemeStore } from "../store/themeStore";

/* ---------- REUSABLE SETTINGS ITEM ---------- */

function SettingsItem({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  onPress?: () => void;
}) {
  const theme = useTheme();
  return (
    <TouchableOpacity style={[styles.item, { borderColor: theme.border }]} onPress={onPress}>
      <Ionicons name={icon} size={22} color={theme.text} />

      <View style={styles.itemText}>
        <ThemedText style={styles.itemTitle}>{title}</ThemedText>
        {subtitle && <ThemedText style={styles.itemSubtitle}>{subtitle}</ThemedText>}
      </View>

      <Ionicons name="chevron-forward" size={18}  color={theme.text} />
    </TouchableOpacity>
  );
}

/* ---------- MAIN SCREEN ---------- */

export default function SettingsScreen() {
  const darkMode = useThemeStore((s) => s.darkMode);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const theme = useTheme();
  
  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* ACCOUNT SECTION */}
      <ThemedText style={styles.sectionTitle}>Account</ThemedText>

      <SettingsItem
        icon="person-outline"
        title="Name"
        subtitle="John Doe"
        onPress={() => Alert.alert("Edit Name", "Name editor placeholder")}
      />

      <SettingsItem
        icon="mail-outline"
        title="Email"
        subtitle="john@email.com"
        onPress={() => Alert.alert("Edit Email", "Email editor placeholder")}
      />

      {/* THEME SECTION */}
      <ThemedText style={styles.sectionTitle}>Appearance</ThemedText>

      <View style={styles.switchRow}>
        <View style={styles.switchLabel}>
          <Ionicons name="moon-outline" size={22} color={theme.text} />
          <ThemedText style={styles.switchText}>Dark Theme</ThemedText>
        </View>

        <Switch
          value={darkMode}
          onValueChange={toggleTheme}
          trackColor={{ false: "#ccc", true: "#22c55e" }} // background of switch
          thumbColor={darkMode ? "#fff" : "#000"} // circle color
        />
      </View>

      {/* APP INFO */}
      <ThemedText style={styles.sectionTitle}>App</ThemedText>

      <SettingsItem
        icon="information-circle-outline"
        title="About App"
        subtitle="Invoice Scanner v1.0"
        onPress={() =>
          Alert.alert(
            "About",
            "Mobile invoice capture & sync system.\nMore info can go here."
          )
        }
      />

      <SettingsItem
        icon="document-text-outline"
        title="Terms & Privacy"
        onPress={() =>
          Alert.alert("Terms", "Terms and privacy policy placeholder")
        }
      />
    </ScrollView>
  );
}

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 30,
    marginBottom: 10,
  },

  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "#f1f1f1",
  },

  itemText: {
    flex: 1,
    marginLeft: 12,
  },

  itemTitle: {
    fontSize: 16,
    fontWeight: "500",
  },

  itemSubtitle: {
    fontSize: 12,
    color: "#6b7280",
  },

  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
  },

  switchLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  switchText: {
    fontSize: 16,
  },
});