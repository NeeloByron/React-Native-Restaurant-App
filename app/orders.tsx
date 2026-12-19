import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { Link, useFocusEffect, useRouter } from "expo-router";
import { getOrders, type SavedOrder } from "../src/lib/orders";

export default function OrdersScreen() {
  const [orders, setOrders] = useState<SavedOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const router = useRouter();

  useFocusEffect(useCallback(() => {
    let active = true;
    setIsLoading(true);
    setMessage("");
    getOrders()
      .then(({ orders: savedOrders }) => {
        if (active) setOrders(savedOrders);
      })
      .catch((error: unknown) => {
        if (active) setMessage(error instanceof Error ? error.message : "Could not load orders.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []));

  return (
    <View className="flex-1 bg-[#F7F6F2]">
      <ScrollView contentContainerClassName="px-5 pb-10 pt-14">
        <Pressable onPress={() => router.back()} className="mb-5 self-start">
          <Text className="font-semibold text-[#C8102E]">← Back</Text>
        </Pressable>
        <Text className="mb-6 text-3xl font-black text-[#182235]">My orders</Text>
        {isLoading ? (
          <ActivityIndicator color="#C8102E" />
        ) : message ? (
          <View className="rounded-3xl bg-white p-5">
            <Text className="font-bold text-[#182235]">{message}</Text>
            <Link href="/sign-up" className="mt-4 font-bold text-[#C8102E]">Sign in or create an account</Link>
          </View>
        ) : orders.length === 0 ? (
          <View className="items-center rounded-3xl bg-white px-6 py-10">
            <Text className="text-4xl">🧾</Text>
            <Text className="mt-4 text-xl font-extrabold text-[#182235]">No orders yet</Text>
            <Text className="mt-2 text-center text-[#626873]">When you place an order, it will show up here.</Text>
            <Link href="/" className="mt-5 font-bold text-[#C8102E]">Browse the menu</Link>
          </View>
        ) : (
          orders.map((order) => (
            <View key={order.id} className="mb-4 rounded-3xl bg-white p-5">
              <View className="flex-row items-start justify-between">
                <View className="flex-1 pr-3">
                  <Text className="font-extrabold text-[#182235]">Order {order.id.slice(0, 8).toUpperCase()}</Text>
                  <Text className="mt-1 text-xs text-[#626873]">{new Date(order.createdAt).toLocaleString()}</Text>
                </View>
                <Text className="rounded-full bg-[#FFF0B3] px-3 py-1 text-xs font-bold capitalize text-[#182235]">{order.status}</Text>
              </View>

              {order.items.map((item, index) => (
              <View key={`${order.id}-${item.id}-${index}`} className="mt-3 rounded-2xl bg-[#F7F6F2] p-3">
               <Text className="font-bold text-[#182235]">{item.quantity} × {item.name}</Text>

              {/* Show choices only when they were saved with the order. */}
               {item.customization?.side && (
               <Text className="mt-1 text-xs text-[#626873]"> Side: {item.customization.side}</Text>
              )}

             {item.customization?.drink &&
               item.customization.drink !== "No drink" && (
            <Text className="mt-1 text-xs text-[#626873]">Drink: {item.customization.drink}</Text>
             )}

           {!!item.customization?.extras?.length && (
           <Text className="mt-1 text-xs text-[#626873]"> Extras: {item.customization.extras.join(", ")}</Text>
           )}

          {!!item.customization?.removedIngredients?.length && (
           <Text className="mt-1 text-xs text-[#626873]">Without: {item.customization.removedIngredients.join(", ")}</Text>
          )}

            <Text className="mt-2 font-bold text-[#C8102E]">R {(item.price * item.quantity).toFixed(2)}</Text>
             </View>
            ))}
              <Text className="mt-3 text-xs leading-4 text-[#626873]">Delivery: {order.deliveryAddress}</Text>
              <Text className="mt-1 text-xs text-[#626873]">Payment: {order.paymentMethod}</Text>
              <View className="mt-4 border-t border-[#E8E5DE] pt-3">
                <Text className="font-extrabold text-[#C8102E]">Total R {order.total.toFixed(2)}</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
