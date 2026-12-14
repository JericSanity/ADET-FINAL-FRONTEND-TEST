import { Stack } from "expo-router";

export default function DefaultLayout() {
  return (
    <Stack>
      {/* Hide the header around the tabbed home and profile screens. */}
      <Stack.Screen name="(tabs)" options={{
        headerShown: false
      }} />
      <Stack.Screen name="posts/create" options={{
        headerTitle: "Create Post"
      }} />
      <Stack.Screen name="posts/edit" options={{
        headerTitle: "Edit Post"
      }} />
    </Stack>
  )
}