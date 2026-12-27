import { useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View, } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { authClient } from "../src/lib/authClient";
import { saveProfile, type CustomerProfile } from "../src/lib/profile";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Text as UiText } from "@/components/ui/text";
import DeliveryMap from "@/components/DeliveryMap";

type AuthUser = {
  email: string;
  name: string;
};

export default function SignUpScreen() {
  const inputClassName = "h-14 rounded-full border-[#E8E5DE] bg-[#F7F6F2] px-5 text-base text-[#182235]"; // shared styling for all customer form inputs.
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [phone, setPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [demoCardBrand, setDemoCardBrand] = useState<CustomerProfile["demoCardBrand"]>("Visa");
  const [demoCardLast4, setDemoCardLast4] = useState("4242");
  const [demoCardExpiryMonth, setDemoCardExpiryMonth] = useState("12");
  const [demoCardExpiryYear, setDemoCardExpiryYear] = useState(String(new Date().getFullYear() + 2));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isSignIn, setIsSignIn] = useState(mode === "sign-in");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState<{ latitude: number; longitude: number } | null>(null); // stores the delivery pin selected by the customer.

  useEffect(() => {
    let isMounted = true;

    authClient
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted) return;
        if (error) setMessage(error.message ?? "Could not check your session.");
        if (data?.user) {
          setUser({ email: data.user.email ?? "", name: data.user.name ?? "Customer" });
        }
      })
      .catch((error: unknown) => {
        if (isMounted) {
          setMessage(error instanceof Error ? error.message : "Could not check your session.");
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const submit = async () => {
    setMessage("");
    setIsSubmitting(true);

    try {
      const result = isSignIn
        ? await authClient.signIn.email({ email: email.trim(), password })
        : await authClient.signUp.email({
            name: name.trim(),
            email: email.trim(),
            password,
          });

      if (result.error) {
        setMessage(result.error.message ?? "Authentication failed.");
        return;
      }

      const { data, error } = await authClient.getSession();
      if (error) {
        setMessage(error.message ?? "Could not check your session.");
        return;
      }

      if (!data?.user) {
        setMessage("Account created. Sign in to continue.");
        setIsSignIn(true);
        setPassword("");
        return;
      }

      setUser({ email: data.user.email ?? "", name: data.user.name ?? "Customer" });
      setPassword("");
      if (!isSignIn) {
        await saveProfile({
          firstName: name.trim(),
          surname: surname.trim(),
          phone: phone.trim(),
          deliveryAddress: deliveryAddress.trim(),
          deliveryLocation,
          demoCardBrand,
          demoCardLast4,
          demoCardExpiryMonth: Number(demoCardExpiryMonth),
          demoCardExpiryYear: Number(demoCardExpiryYear),
        });
      }
      setMessage(isSignIn ? "You are signed in." : "Your account was created and signed in with Neon Auth.");
    } catch (error: unknown) {
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const signOut = async () => {
    setMessage("");
    setIsSubmitting(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        setMessage(error.message ?? "Could not sign out.");
        return;
      }
      setUser(null);
      setMessage("You have been signed out.");
    } catch (error: unknown) {
      setMessage(error instanceof Error ? error.message : "Could not sign out.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F7F6F2]">
        <ActivityIndicator color="#C8102E" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#F7F6F2]"
      behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        contentContainerClassName="flex-grow justify-center px-6 py-12"
        keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.replace("/")} accessibilityRole="button">
          <Text className="mb-8 font-semibold text-[#C8102E]">← Back to menu</Text>
        </Pressable>

        <View className="rounded-3xl bg-white p-6">
          {/* display the heading for the current form. */}
          <Text className="text-3xl font-black text-[#182235]">{user ? "You’re signed in" : isSignIn ? "Welcome Back" : "Register Account"}</Text>
          <Text className="mb-6 mt-2 text-sm leading-5 text-[#626873]">
            {user ? "Your Burger Craft account is ready." : isSignIn ? "Sign in to order your favourite meals."  : "Create your Burger Craft account to get started."}</Text>

          {user ? (
            <>
              <View className="rounded-2xl bg-[#F7F6F2] p-4">
                <Text className="font-bold text-[#182235]">{user.name}</Text>
                <Text className="mt-1 text-[#626873]">{user.email}</Text>
              </View>
              
              <Pressable onPress={() => router.push("/profile" as never)} className="mt-4 items-center rounded-2xl bg-[#FFF0B3] px-5 py-4">
                <Text className="font-bold text-[#182235]">View or edit profile</Text>
              </Pressable>

              <Pressable
                onPress={signOut}
                disabled={isSubmitting}
                className="mt-5 items-center rounded-2xl bg-[#C8102E] px-5 py-4">
                <Text className="font-bold text-white">{isSubmitting ? "Please wait…" : "Sign out"}</Text>
              </Pressable>
            </>
          ) : (
            <>
              {!isSignIn && (
                <>

              {/* Customer first name */}
              <View className="mb-4">
                <Text className="mb-2 text-sm font-semibold text-[#182235]">First name</Text>
                  <Input
                       value={name}
                       onChangeText={setName}
                       placeholder="Enter your first name"
                       placeholderTextColor="#626873"
                       autoCapitalize="words"
                       className={inputClassName} />
               </View>

             {/* Customer surname */}
             <View className="mb-4">
              <Text className="mb-2 text-sm font-semibold text-[#182235]">Surname</Text>
               <Input
                   value={surname}
                   onChangeText={setSurname}
                   placeholder="Enter your surname"
                   placeholderTextColor="#626873"
                   autoCapitalize="words"
                   className={inputClassName} />
             </View>

              {/* Customer contact number */}
              <View className="mb-4">
               <Text className="mb-2 text-sm font-semibold text-[#182235]">Contact number</Text>
                 <Input
                      value={phone}
                      onChangeText={setPhone}
                      placeholder="Enter your contact number"
                      placeholderTextColor="#626873"
                      keyboardType="phone-pad"
                      className={inputClassName}/>
                </View>

              {/* Customer delivery address */}
              <View className="mb-4">
               <Text className="mb-2 text-sm font-semibold text-[#182235]">Delivery address</Text>
                <Input
                     value={deliveryAddress}
                     onChangeText={setDeliveryAddress}
                     placeholder="Enter your delivery address"
                     placeholderTextColor="#626873"
                     className={inputClassName} />
                </View>

                {/* Let the customer confirm their delivery location. */}
               <View className="mb-5">
                 <DeliveryMap onLocationChange={setDeliveryLocation} />
                  {deliveryLocation && (
                  <Text className="mt-2 text-sm font-semibold text-[#626873]">Location selected</Text>
                 )}
              </View>

              {/* Payment method section */}
              <View className="mb-4 mt-2">
               <Text className="text-lg font-bold text-[#182235]">Payment method</Text>
                <Text className="mt-1 text-sm leading-5 text-[#626873]">Add a card for checkout. Use test details in this development version.</Text>
                </View>

                  <View className="mb-3 flex-row">
                    {(["Visa", "Mastercard"] as const).map((brand) => (
                      <Pressable key={brand} onPress={() => setDemoCardBrand(brand)} className={`mr-2 rounded-full px-4 py-2 ${demoCardBrand === brand ? "bg-[#C8102E]" : "bg-[#FFF0B3]"}`}>
                        <Text className={`font-bold ${demoCardBrand === brand ? "text-white" : "text-[#182235]"}`}>{brand}</Text>
                      </Pressable>
                    ))}
                  </View>
                  <TextInput value={demoCardLast4} onChangeText={(value) => setDemoCardLast4(value.replace(/\D/g, "").slice(0, 4))} placeholder="Demo card last four digits" keyboardType="number-pad" maxLength={4} className="mb-3 rounded-2xl border border-[#E8E5DE] bg-white px-4 py-4 text-[#182235]" />
                  
                  {/* Card expiry fields */}
                  <View className="mb-4 flex-row gap-3">
                   <View className="min-w-0 flex-1">
                    <Text className="mb-2 text-sm font-semibold text-[#182235]">Expiry month</Text>
                     <Input
                           value={demoCardExpiryMonth}
                           onChangeText={(value) => setDemoCardExpiryMonth(value.replace(/\D/g, "").slice(0, 2))}
                           placeholder="MM"
                           keyboardType="number-pad"
                           maxLength={2}
                           className="h-14 w-full min-w-0 rounded-full bg-[#F7F6F2] px-4 text-[#182235]"/>
                    </View>

                 <View className="min-w-0 flex-1">
                  <Text className="mb-2 text-sm font-semibold text-[#182235]"> Expiry year </Text>
                   <Input
                        value={demoCardExpiryYear}
                        onChangeText={(value) => setDemoCardExpiryYear(value.replace(/\D/g, "").slice(0, 4))}
                        placeholder="YYYY"
                        keyboardType="number-pad"
                        maxLength={4}
                        className="h-14 w-full min-w-0 rounded-full bg-[#F7F6F2] px-4 text-[#182235]"/>
                  </View>
                 </View>
                </>
              )}
              
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Email address"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                className="mb-3 rounded-2xl border border-[#E8E5DE] bg-white px-4 py-4 text-[#182235]" />

              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Password (at least 8 characters)"
                autoCapitalize="none"
                autoComplete={isSignIn ? "current-password" : "new-password"}
                secureTextEntry
                className="rounded-2xl border border-[#E8E5DE] bg-white px-4 py-4 text-[#182235]"/>

              {message ? <Text className="mt-4 text-sm text-[#C8102E]">{message}</Text> : null}

              {/* Submit the form and show progress while loading. */}
               <Button
                 onPress={submit}
                  disabled={
                    isSubmitting ||
                   !email.trim() ||
                   !password ||
                  (!isSignIn &&
                 (!name.trim() ||
                  !surname.trim() ||
                  !phone.trim() ||
                  !deliveryAddress.trim() ||
                  !/^\d{4}$/.test(demoCardLast4) ||
                  !demoCardExpiryMonth ||
                  !demoCardExpiryYear))}
              className="mt-5 h-14 w-full flex-row items-center justify-center rounded-full bg-[#C8102E] px-4 disabled:opacity-60">
           {isSubmitting ? (
             <>
              <ActivityIndicator color="#FFFFFF" size="small" />

               <UiText className="text-center text-base font-bold text-white">Please wait...</UiText>
            </>
            ) : (
           <UiText className="text-center text-base font-bold text-white">{isSignIn ? "Sign in" : "Create account"}
          </UiText>
           )}
          </Button>

              <Pressable
                onPress={() => {
                  setIsSignIn((current) => !current);
                  setMessage("");}}
                className="mt-5 items-center">
                <Text className="text-sm font-semibold text-[#182235]">{isSignIn ? "New here? Create an account" : "Already have an account? Sign in"}</Text>
              </Pressable>
            </>
          )}

          {user && message ? <Text className="mt-4 text-sm text-[#626873]">{message}</Text> : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
