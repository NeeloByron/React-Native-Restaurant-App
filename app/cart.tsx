import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { clearCart, decreaseQuantity, increaseQuantity, removeFromCart, } from "../src/features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "../src/store/hooks";
import { authClient } from "../src/lib/authClient";
import { placeOrder } from "../src/lib/orders";

export default function CartScreen() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState<string | null>(null);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity,0,);

  const checkout = async () => {
    setIsSubmitting(true);
    setMessage("");
    try {
      const { data, error } = await authClient.getSession();
      if (error) throw new Error(error.message ?? "Could not check your sign-in.");
      if (!data?.session?.token) {
        router.push("/sign-up");
        return;
      }
      const result = await placeOrder(items);
      setOrderId(result.order.id);
      dispatch(clearCart());
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not place your order.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View className="flex-1 bg-[#F7F6F2]">
      <ScrollView
          className="flex-1"
          contentContainerClassName="px-5 pb-8 pt-14">
        {orderId ? (
          <View className="mt-8 rounded-3xl bg-white p-6">
            <Text className="text-3xl font-black text-[#182235]">Order placed!</Text>
            <Text className="mt-2 leading-5 text-[#626873]">Your order has been saved to your account. Payment and restaurant fulfilment are not connected yet.</Text>
            <Text className="mt-4 text-xs text-[#626873]">Order reference</Text>
            <Text selectable className="mt-1 font-bold text-[#182235]">{orderId}</Text>
            <Pressable onPress={() => router.replace("/orders")} className="mt-5 items-center rounded-2xl bg-[#C8102E] px-5 py-4">
              <Text className="font-bold text-white">View my orders</Text>
            </Pressable>
            <Link href="/" className="mt-5 self-center font-bold text-[#C8102E]">Back to menu</Link>
          </View>
        ) : (
          <>
        <View className="mb-6 flex-row items-center justify-between">
          <Text className="text-3xl font-extrabold text-[#182235]"> Your bag</Text>

          {items.length > 0 && (
            <Pressable onPress={() => dispatch(clearCart())}>
              <Text className="font-bold text-[#C8102E]">Clear all</Text>
            </Pressable>
          )}
        </View>

        {items.length === 0 ? (
          <View className="items-center rounded-3xl bg-white px-6 py-12">
            <Text className="text-5xl">🛍️</Text>
             <Text className="mt-4 text-xl font-extrabold text-[#182235]">Your bag is empty</Text>
              <Text className="mt-2 text-center text-[#626873]">Add something tasty from the menu.</Text>
               <Link href="/" className="mt-5 font-bold text-[#C8102E]">Back to menu</Link>
              </View>
           ) : (
             <>
            {items.map((item) => (
              <View
                  key={item.id}
                  className="mb-3 flex-row items-center rounded-3xl bg-white p-4">
                 <View className="h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF0B3]">
                  <Text className="text-3xl">{item.emoji}</Text>
                   </View>

                <View className="ml-3 flex-1">
                  <Text className="font-extrabold text-[#182235]">{item.name}</Text>
                  <Text className="mt-1 text-sm font-bold text-[#C8102E]">R {(item.price * item.quantity).toFixed(2)}</Text>

                  <View className="mt-2 flex-row items-center">
                    <Pressable
                         onPress={() => dispatch(decreaseQuantity(item.id))}
                         className="h-8 w-8 items-center justify-center rounded-full bg-[#FFF0B3]">
                      <Text className="text-lg font-bold text-[#182235]">−</Text>
                    </Pressable>

                    <Text className="mx-3 font-bold text-[#182235]">{item.quantity}</Text>

                    <Pressable
                          onPress={() => dispatch(increaseQuantity(item.id))}
                          className="h-8 w-8 items-center justify-center rounded-full bg-[#FFF0B3]">
                      <Text className="text-lg font-bold text-[#182235]">+</Text>
                    </Pressable>

                    <Pressable
                        onPress={() => dispatch(removeFromCart(item.id))}
                        className="ml-4">
                      <Text className="text-xs font-bold text-[#C8102E]">Remove</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            ))}

            <View className="mt-3 rounded-3xl bg-white p-5">
              <View className="flex-row justify-between">
                <Text className="text-lg font-extrabold text-[#182235]">Total</Text>
                <Text className="text-lg font-extrabold text-[#C8102E]">R {total.toFixed(2)}</Text>
              </View>
              {message ? <Text accessibilityRole="alert" className="mt-4 text-sm text-[#C8102E]">{message}</Text> : null}
              <Pressable
                accessibilityRole="button"
                onPress={checkout}
                disabled={isSubmitting}
                className={`mt-5 items-center rounded-2xl px-5 py-4 ${isSubmitting ? "bg-[#A9ADB4]" : "bg-[#C8102E]"}`}>
                {isSubmitting ? <ActivityIndicator color="white" /> : <Text className="font-bold text-white">Continue to checkout</Text>}
              </Pressable>
              <Text className="mt-3 text-center text-xs leading-4 text-[#626873]">Sign in is required. Payment and delivery details will be added in a later step.</Text>
            </View>
          </>
        )}
          </>
        )}
      </ScrollView>
    </View>
  );
}
