import "@/global.css";

import { Stack } from "expo-router";

export default function RootLayout() {
  // Stack navigation controls screen-to-screen movement.
  return <Stack screenOptions={{
    // Custom layouts hide the default navigation header.
    headerShown: false,
  }} />;
}
