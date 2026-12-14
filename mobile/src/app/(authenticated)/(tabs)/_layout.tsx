import React from "react";
import { Tabs } from "expo-router";
import { Home, User } from 'lucide-react-native';

export default function TabsLayout() {
  return (
   // Bottom tabs switch between home and profile screens.
   <Tabs screenOptions={{ headerShown: false }}>
    <Tabs.Screen name="home" options={{
        tabBarIcon: () => <Home/>
    }} />
    <Tabs.Screen name="profile" options={{
        tabBarIcon: () => <User/> 
    }} />
   </Tabs>
  )
}