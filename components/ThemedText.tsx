import React from "react";
import { StyleProp, Text, TextStyle } from "react-native";
import { useTheme } from "../hooks/useTheme";

type Props = {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
};

export function ThemedText({ children, style }: Props) {
  const theme = useTheme();

  return <Text style={[{ color: theme.text }, style]}>{children}</Text>;
}