import { Redirect } from "expo-router";

export default function Index() {
  // The app starts by opening the login screen.
  return <Redirect href="/login" />;
}
