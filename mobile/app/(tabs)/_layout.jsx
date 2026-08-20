import { Redirect, Tabs } from 'expo-router'
import React from 'react'
import { useAuth } from '@clerk/clerk-expo'
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from '../../constants/colors';

const TabsLayout = () => {
  const { isSignedIn, isLoaded} = useAuth()
  if (!isSignedIn) return <Redirect href="/(auth)/sign-in" />
  if(!isLoaded) return null;

  return <Tabs screenOptions={{
    headerShown:false,
    tabBarActiveTintColor:COLORS.primary,
    tabBarInactiveTintColor:COLORS.textLight,
    tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          paddingBottom: 8,
          paddingTop: 8,
          height: 80,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
      
    }}>
  <Tabs.Screen
  name="index"
  options={{
    title:"Recipe",
    tabBarIcon:({ color, size})=> <Ionicons name="restaurant"
    size={size}
    color={color}/>
  }}
  />
  <Tabs.Screen
  name="search"
  options={{
    title:"Search",
    tabBarIcon:({ color, size})=> <Ionicons name="search"
    size={size}
    color={color}/>
  }}
  />
  <Tabs.Screen
  name="favourites"
  options={{
    title:"Favourites",
    tabBarIcon:({ color, size})=> <Ionicons name="heart"
    size={size}
    color={color}/>
  }}
  />

  </Tabs>
}

export default TabsLayout