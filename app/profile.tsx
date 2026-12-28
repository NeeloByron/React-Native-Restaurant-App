import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View, } from "react-native";
import { Link, useFocusEffect, useRouter } from "expo-router";
import { getProfile, saveProfile, type CustomerProfile, } from "../src/lib/profile";
import { authClient } from "../src/lib/authClient";

// Default values for a customer without a saved profile.
const emptyProfile: CustomerProfile = {
  firstName: "",
  surname: "",
  phone: "",
  deliveryAddress: "",
  deliveryLocation: null,
  demoCardBrand: "Visa",
  demoCardLast4: "4242",
  demoCardExpiryMonth: 12,
  demoCardExpiryYear: new Date().getFullYear() + 2,
};

export default function ProfileScreen() {
  const [profile, setProfile] = useState<CustomerProfile>(emptyProfile);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [signedOut, setSignedOut] = useState(false);
  const [email, setEmail] = useState("");
  const router = useRouter();

  useFocusEffect(useCallback(() => {
    let active = true;
    setIsLoading(true);
    setMessage("");
    setSignedOut(false);
    Promise.all([getProfile(), authClient.getSession()])
      .then(([{ profile: saved }, session]) => {
        if (session.error) throw new Error(session.error.message ?? "Could not load your account.");
        if (active) setEmail(session.data?.user?.email ?? "");
        if (active && saved) setProfile(saved);
        else if (active) setProfile(emptyProfile);
      })
      .catch((error: unknown) => {
        if (!active) return;
        const text = error instanceof Error ? error.message : "Could not load your profile.";
        setMessage(text);
        setSignedOut(text.toLowerCase().includes("sign in"));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []));

  const update = <K extends keyof CustomerProfile>(key: K, value: CustomerProfile[K]) => {
    setProfile((current) => ({ ...current, [key]: value }));
  };

  const save = async () => {
    setIsSaving(true);
    setMessage("");
    try {
      const { profile: saved } = await saveProfile(profile);
      setProfile(saved);
      setMessage("Your profile has been saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your profile.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <View className="flex-1 items-center justify-center bg-[#F7F6F2]"><ActivityIndicator color="#C8102E" /></View>;
  }

  if (signedOut) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F7F6F2] px-6">
        <Text className="text-2xl font-black text-[#182235]">Sign in to view your profile</Text>
        <Link href="/sign-up" className="mt-5 font-bold text-[#C8102E]">Go to sign in</Link>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#F7F6F2]">
      <ScrollView contentContainerClassName="px-5 pb-10 pt-14" keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} className="mb-5 self-start">
          <Text className="font-semibold text-[#C8102E]">← Back</Text>
        </Pressable>
        <Text className="text-3xl font-black text-[#182235]">Your profile</Text>
        <Text className="mb-6 mt-2 text-sm leading-5 text-[#626873]">Keep your contact and delivery details up to date.</Text>

        <View className="rounded-3xl bg-white p-5">
          <Text className="mb-4 text-lg font-extrabold text-[#182235]">Contact details</Text>
          <Text className="mb-1 text-xs font-bold text-[#626873]">Email</Text>
          <Text className="mb-2 rounded-2xl bg-[#F7F6F2] px-4 py-4 text-[#626873]">{email || "No email found"}</Text>
          <Text className="mb-3 text-xs leading-4 text-[#858A92]">Email is managed by Neon Auth and can’t be changed from this profile screen.</Text>
          <TextInput value={profile.firstName} onChangeText={(value) => update("firstName", value)} placeholder="First name" className="mb-3 rounded-2xl border border-[#E8E5DE] px-4 py-4 text-[#182235]" />
          <TextInput value={profile.surname} onChangeText={(value) => update("surname", value)} placeholder="Surname" className="mb-3 rounded-2xl border border-[#E8E5DE] px-4 py-4 text-[#182235]" />
          <TextInput value={profile.phone} onChangeText={(value) => update("phone", value)} placeholder="Contact number" keyboardType="phone-pad" className="mb-3 rounded-2xl border border-[#E8E5DE] px-4 py-4 text-[#182235]" />
          <TextInput value={profile.deliveryAddress} onChangeText={(value) => { update("deliveryAddress", value); update("deliveryLocation", null); }}
                     placeholder="Delivery address"
                     multiline
                     className="min-h-24 rounded-2xl border border-[#E8E5DE] px-4 py-4 text-[#182235]" />
        </View>

        <View className="mt-4 rounded-3xl bg-white p-5">
          <Text className="text-lg font-extrabold text-[#182235]">Demo payment card</Text>
          <Text className="mb-4 mt-1 text-xs leading-4 text-[#626873]">This project has no payment processor. Only demo card details are stored—never enter a real card number or security code.</Text>
          <View className="mb-3 flex-row">
            {(["Visa", "Mastercard"] as const).map((brand) => (
              <Pressable key={brand} onPress={() => update("demoCardBrand", brand)} className={`mr-2 rounded-full px-4 py-2 ${profile.demoCardBrand === brand ? "bg-[#C8102E]" : "bg-[#F7F6F2]"}`}>
                <Text className={`font-bold ${profile.demoCardBrand === brand ? "text-white" : "text-[#182235]"}`}>{brand}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput value={profile.demoCardLast4} onChangeText={(value) => update("demoCardLast4", value.replace(/\D/g, "").slice(0, 4))} placeholder="Demo card last four digits" keyboardType="number-pad" maxLength={4} className="mb-3 rounded-2xl border border-[#E8E5DE] px-4 py-4 text-[#182235]" />
          <View className="flex-row">
            <TextInput value={String(profile.demoCardExpiryMonth)} onChangeText={(value) => update("demoCardExpiryMonth", Number(value.replace(/\D/g, "").slice(0, 2)) || 0)} placeholder="Expiry month" keyboardType="number-pad" maxLength={2} className="mr-3 flex-1 rounded-2xl border border-[#E8E5DE] px-4 py-4 text-[#182235]" />
            <TextInput value={String(profile.demoCardExpiryYear)} onChangeText={(value) => update("demoCardExpiryYear", Number(value.replace(/\D/g, "").slice(0, 4)) || 0)} placeholder="Expiry year" keyboardType="number-pad" maxLength={4} className="flex-1 rounded-2xl border border-[#E8E5DE] px-4 py-4 text-[#182235]" />
          </View>
        </View>

        {message ? <Text accessibilityRole="alert" className="mt-4 text-sm text-[#C8102E]">{message}</Text> : null}
        <Pressable onPress={save} disabled={isSaving} className={`mt-5 items-center rounded-2xl px-5 py-4 ${isSaving ? "bg-[#A9ADB4]" : "bg-[#C8102E]"}`}>
          {isSaving ? <ActivityIndicator color="white" /> : <Text className="font-bold text-white">Save profile</Text>}
        </Pressable>
      </ScrollView>
    </View>
  );
}
