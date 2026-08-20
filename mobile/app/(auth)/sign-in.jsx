import {
  View,
  Text,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {React, useState }from 'react'
import{Image} from 'expo-image'
import { authStyles } from "../../assets/styles/auth.style";
import { COLORS } from "../../constants/colors";
import { useRouter, Redirect } from "expo-router";
import { useSignIn, useAuth} from "@clerk/clerk-expo";


const SignInScreen = () => {
  const router = useRouter();

  const { signIn, setActive, isLoaded } = useSignIn();
  const {isSignedIn, isLoaded: authLoaded}=useAuth();
 

  // Wait until Clerk has loaded
  if (!isLoaded || !authLoaded) {
    return null;
  }

  // User already has a session
  if (isSignedIn) {
    return <Redirect href="/(tabs)" />;
  }

  const [email, setEmail] = useState();
  const [password, setPassword] = useState();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const handleSignIn= async()=> {
    if(!email || !password){
      Alert.alert("Please fill in all the fields!")
      return
    }
    if(!isLoaded) return;

    setLoading(true)
    try {
      const signInAttempt=await signIn.create({
        identifier:email,
        password
      })
      if(signInAttempt.status==="complete"){
        await setActive({
          session: signInAttempt.createdSessionId
        })
        router.replace("/(tabs)");
      }else{
        Alert.alert("Sign in Failed!")
        console.error(JSON.stringify(signInAttempt,null,2))
      }
    } catch (error) {
          Alert.alert("Error", error.errors?.[0]?.message || "Failed to sign in");
          console.error(JSON.stringify(error, null, 2));
        
    } finally {
      setLoading(false)

    }

  }


  return (
    <View style={authStyles.container}>
      <KeyboardAvoidingView
       style={authStyles.keyboardView}
       behavior={Platform.OS==="ios"?"height":"padding"}
       keyboardVerticalOffset={Platform.OS==="ios"?64:0}
      >
        <ScrollView
        contentContainerStyle={authStyles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        >

          <View style={authStyles.imageContainer}>
            <Image
            source={require("../../assets/images/i1.png")}
            style={authStyles.image}
            contentFit="contain" /> 
         </View>

         <Text style={authStyles.title}>Welcome Back</Text>

         
          {/* FORM CONTAINER */}
          <View style={authStyles.formContainer}>
            {/* Email Input */}
            <View style={authStyles.inputContainer}>
              <TextInput
                style={authStyles.textInput}
                placeholder="Enter email"
                placeholderTextColor={COLORS.textLight}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* PASSWORD INPUT */}
            <View style={authStyles.inputContainer}>
              <TextInput
                style={authStyles.textInput}
                placeholder="Enter password"
                placeholderTextColor={COLORS.textLight}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={authStyles.eyeButton}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? "eye-outline" : "eye-off-outline"}
                  size={20}
                  color={COLORS.textLight}
                />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[authStyles.authButton, loading && authStyles.buttonDisabled]}
              onPress={handleSignIn}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={authStyles.buttonText}>{loading ? "Signing In..." : "Sign In"}</Text>
            </TouchableOpacity>

            {/* Sign Up Link */}
            <TouchableOpacity
              style={authStyles.linkContainer}
              onPress={() => router.push("/(auth)/sign-up")}
            >
              <Text style={authStyles.linkText}>
                Don't have an account? <Text style={authStyles.link}>Sign up</Text>
              </Text>
            </TouchableOpacity>
          </View>

        </ScrollView>

      </KeyboardAvoidingView>    
    </View>
  )
}

export default SignInScreen