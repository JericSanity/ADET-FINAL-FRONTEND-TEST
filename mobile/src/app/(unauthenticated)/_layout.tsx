import { Stack } from "expo-router";

export default function AuthLayout() {
  // Login and registration screens share this navigation stack.
  return (
    <Stack screenOptions={{ headerShown: false }} />
  )
}