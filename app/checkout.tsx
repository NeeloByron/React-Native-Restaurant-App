import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Link, useFocusEffect, useRouter } from "expo-router";
import { clearCart } from "../src/features/cart/cartSlice";
import { getProfile, type CustomerProfile } from "../src/lib/profile";
import { placeOrder } from "../src/lib/orders";
import { useAppDispatch, useAppSelector } from "../src/store/hooks";

export default function CheckoutScreen() {
  const items = useAppSelector((state) => state.cart.items);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [address, setAddress] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState<{ latitude: number; longitude: number; } | null>(null); // holds the delivery location for this order.
  const [paymentChoice, setPaymentChoice] = useState<"demo-card" | "cash">("demo-card");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [orderReference, setOrderReference] = useState("");
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  useFocusEffect(useCallback(() => {
    let active = true;
    setIsLoading(true);
    setMessage("");
    getProfile()
      .then(({ profile: saved }) => {
        if (!active) return;
        setProfile(saved);
        setAddress(saved?.deliveryAddress ?? "");
        setDeliveryLocation(saved?.deliveryLocation ?? null);
      })
      .catch((error: unknown) => {
        if (active) setMessage(error instanceof Error ? error.message : "Could not load checkout details.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []));

  const submitOrder = async () => {
    setMessage("");
    setIsSubmitting(true);
    try {
      const result = await placeOrder(items, address, paymentChoice, deliveryLocation);
      setOrderReference(result.order.id);
      dispatch(clearCart());
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not place your order.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <View className="flex-1 items-center justify-center bg-[#F7F6F2]"><ActivityIndicator color="#C8102E" /></View>;
  }

  return (
    <View className="flex-1 bg-[#F7F6F2]">
      <ScrollView contentContainerClassName="px-5 pb-10 pt-14" keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} className="mb-5 self-start">
          <Text className="font-semibold text-[#C8102E]">← Back to bag</Text>
        </Pressable>

        {orderReference ? (
          <View className="rounded-3xl bg-white p-6">
            <Text className="text-3xl font-black text-[#182235]">Order saved</Text>
            <Text className="mt-2 leading-5 text-[#626873]">The order is in your history. No payment was taken and the restaurant won’t receive it.</Text>
            <Text className="mt-4 text-xs text-[#626873]">Order reference</Text>
            <Text selectable className="mt-1 font-bold text-[#182235]">{orderReference}</Text>
            <Pressable onPress={() => router.replace("/orders")} className="mt-5 items-center rounded-2xl bg-[#C8102E] px-5 py-4">
              <Text className="font-bold text-white">View my orders</Text>
            </Pressable>
          </View>
        ) : !profile ? (
          <View className="items-center rounded-3xl bg-white px-6 py-10">
            <Text className="text-xl font-extrabold text-[#182235]">Complete your profile first</Text>
            <Text className="mt-2 text-center leading-5 text-[#626873]">Checkout needs your contact, delivery, and demo payment details.</Text>
            <Link href={"/profile" as never} className="mt-5 font-bold text-[#C8102E]">Open my profile</Link>
          </View>
        ) : items.length === 0 ? (
          <View className="items-center rounded-3xl bg-white px-6 py-10">
            <Text className="text-xl font-extrabold text-[#182235]">Your bag is empty</Text>
            <Link href="/" className="mt-5 font-bold text-[#C8102E]">Browse the menu</Link>
          </View>
        ) : (
          <>
            <Text className="text-3xl font-black text-[#182235]">Checkout</Text>
            <Text className="mb-6 mt-2 text-sm leading-5 text-[#626873]">Confirm where the order should go and choose a demo payment option.</Text>

            <View className="rounded-3xl bg-white p-5">
              <View className="mb-3 flex-row items-center justify-between">
                <Text className="text-lg font-extrabold text-[#182235]">Delivery address</Text>
                <Text className="text-xs font-bold text-[#C8102E]">EDIT FOR THIS ORDER</Text>
              </View>
              {/* Address changes apply to this order. */}
              <TextInput
                     value={address}
                     onChangeText={(value) => {
                     setAddress(value);
                     setDeliveryLocation(null);
                    }}
                placeholder="Street, suburb, city and postal code"
                multiline
                className="min-h-24 rounded-2xl border border-[#E8E5DE] px-4 py-4 text-[#182235]"/>
                {deliveryLocation && (
                   <Text className="mt-2 text-sm font-semibold text-[#626873]">Saved delivery location available</Text>
                )}
              <Text className="mt-2 text-xs leading-4 text-[#858A92]">Your saved profile address is filled in. Changes here apply to this order only.</Text>
            </View>

            <View className="mt-4 rounded-3xl bg-white p-5">
              <Text className="mb-3 text-lg font-extrabold text-[#182235]">Payment method</Text>
              <Pressable onPress={() => setPaymentChoice("demo-card")} className={`mb-3 rounded-2xl border p-4 ${paymentChoice === "demo-card" ? "border-[#C8102E] bg-[#FFF8E3]" : "border-[#E8E5DE]"}`}>
                <Text className="font-bold text-[#182235]">{profile.demoCardBrand} demo card ···· {profile.demoCardLast4}</Text>
                <Text className="mt-1 text-xs text-[#626873]">Expiry {String(profile.demoCardExpiryMonth).padStart(2, "0")}/{profile.demoCardExpiryYear}</Text>
              </Pressable>
              <Pressable onPress={() => setPaymentChoice("cash")} className={`rounded-2xl border p-4 ${paymentChoice === "cash" ? "border-[#C8102E] bg-[#FFF8E3]" : "border-[#E8E5DE]"}`}>
                <Text className="font-bold text-[#182235]">Cash at collection</Text>
                <Text className="mt-1 text-xs text-[#626873]">Demo selection only</Text>
              </Pressable>
              <Link href={"/profile" as never} className="mt-4 self-start font-bold text-[#C8102E]">Change saved demo card</Link>
              <Text className="mt-3 text-xs leading-4 text-[#858A92]">No full card number or security code is stored. This project does not process real payments.</Text>
            </View>

            <View className="mt-4 rounded-3xl bg-white p-5">
              {items.map((item) => (
                <View key={item.id} className="mb-2 flex-row justify-between">
                  <Text className="flex-1 pr-3 text-[#626873]">{item.quantity} × {item.name}</Text>
                  <Text className="font-semibold text-[#182235]">R {(item.price * item.quantity).toFixed(2)}</Text>
                </View>
              ))}
              <View className="mt-3 flex-row justify-between border-t border-[#E8E5DE] pt-4">
                <Text className="text-lg font-extrabold text-[#182235]">Total</Text>
                <Text className="text-lg font-extrabold text-[#C8102E]">R {total.toFixed(2)}</Text>
              </View>
            </View>

            {message ? <Text accessibilityRole="alert" className="mt-4 text-sm text-[#C8102E]">{message}</Text> : null}
            <Pressable onPress={submitOrder} disabled={isSubmitting || address.trim().length < 8} className={`mt-5 items-center rounded-2xl px-5 py-4 ${isSubmitting || address.trim().length < 8 ? "bg-[#A9ADB4]" : "bg-[#C8102E]"}`}>
              {isSubmitting ? <ActivityIndicator color="white" /> : <Text className="font-bold text-white">Place order</Text>}
            </Pressable>
          </>
        )}
      </ScrollView>
    </View>
  );
}
