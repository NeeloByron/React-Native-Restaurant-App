import { Link, useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { clearCart, decreaseQuantity, increaseQuantity, removeFromCart, } from "../src/features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "../src/store/hooks";

export default function CartScreen() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);
  const router = useRouter();
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <View className="flex-1 bg-[#F7F6F2]">
      <ScrollView contentContainerClassName="px-5 pb-8 pt-14">
        <View className="mb-6 flex-row items-center justify-between">
          <Text className="text-3xl font-extrabold text-[#182235]">Your bag</Text>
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
         <View key={item.cartLineId} className="mb-3 rounded-3xl bg-white p-4" >
       {/* Food name and thumbnail */}
        <View className="flex-row items-center">
         <View className="h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF0B3]">
          <Text className="text-3xl">{item.emoji}</Text>
        </View>

         <View className="ml-3 flex-1">
          <Text className="text-lg font-extrabold text-[#182235]">{item.name}</Text>
           <Text className="mt-1 font-bold text-[#C8102E]"> R {(item.price * item.quantity).toFixed(2)}</Text>
         </View>
       </View>

      {/* Display the customer's selected choices */}
      <View className="mt-3"> {item.customization.side && (
        <Text className="text-sm text-[#626873]"> Side: {item.customization.side}</Text>
       )}

       {item.customization.drink && (
         <Text className="text-sm text-[#626873]"> Drink: {item.customization.drink}</Text>
       )}

        {item.customization.extras.length > 0 && (
         <Text className="text-sm text-[#626873]">Extras: {item.customization.extras.join(", ")}</Text>
        )}

       {item.customization.removedIngredients.length > 0 && (
         <Text className="text-sm text-[#626873]"> Without: {item.customization.removedIngredients.join(", ")}</Text>
       )}
     </View>

      {/* Open this specific cart item's editing screen */}
       <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.push({
              pathname: "/item/[id]",
               params: {
                id: item.id,
                cartLineId: item.cartLineId,
              },
            })
          }
        className="mt-3 self-start rounded-xl border border-[#C8102E] px-4 py-2">
        <Text className="font-semibold text-[#C8102E]"> Edit choices</Text>
      </Pressable>

      {/* Change the quantity or remove the cart line */}
       <View className="mt-4 flex-row items-center">
        <Pressable
            onPress={() => dispatch(decreaseQuantity(item.cartLineId))}
            className="h-8 w-8 items-center justify-center rounded-full bg-[#FFF0B3]">
          <Text className="text-lg font-bold text-[#182235]">−</Text>
         </Pressable>

         <Text className="mx-3 font-bold text-[#182235]">{item.quantity}</Text>

         <Pressable
            onPress={() => dispatch(increaseQuantity(item.cartLineId))}
            className="h-8 w-8 items-center justify-center rounded-full bg-[#FFF0B3]">
           <Text className="text-lg font-bold text-[#182235]">+</Text>
         </Pressable>

         <Pressable onPress={() => dispatch(removeFromCart(item.cartLineId))} className="ml-4" >
           <Text className="text-xs font-bold text-[#C8102E]">Remove</Text>
            </Pressable>
           </View>
          </View>
         ))}

            <View className="mt-3 rounded-3xl bg-white p-5">
               <View className="flex-row justify-between">
                <Text className="text-lg font-extrabold text-[#182235]">Total</Text>
                 <Text className="text-lg font-extrabold text-[#C8102E]">R {total.toFixed(2)}</Text>
                   </View>
                    <Pressable onPress={() => router.push("/checkout" as never)} className="mt-5 items-center rounded-2xl bg-[#C8102E] px-5 py-4">
                  <Text className="font-bold text-white">Continue to checkout</Text>
               </Pressable>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}
