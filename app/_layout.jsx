import { Stack, Slot} from "expo-router";
import { HeaderShownContext } from "expo-router/build/react-navigation";
import { ClerkProvider } from '@clerk/clerk-expo'
import { tokenCache } from '@clerk/expo/token-cache'
import { SafeAreaView } from "react-native-safe-area-context";
import {COLORS} from "../constants/colors"
import SafeScreen from "@/components/SafeScreen"

export default function RootLayout() {
  return(
  <ClerkProvider tokenCache={tokenCache}> 
  <SafeScreen>
     <Slot />
  </SafeScreen>
   
  </ClerkProvider>
  );
}
