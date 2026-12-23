import { useState, type Dispatch, type SetStateAction } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { menuCatalog } from "../../src/features/menu/catalog";
import { addToCart, updateCartItem } from "../../src/features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "../../src/store/hooks";
import { menuImages } from "../../src/features/menu/menuImages";

// Adds or removes a choice from a multi-select list, such as extras.
function toggleListChoice(
  choice: string,
  selected: string[],
  setSelected: Dispatch<SetStateAction<string[]>>,
) {
  setSelected(
    selected.includes(choice)
      ? selected.filter((item) => item !== choice)
      : [...selected, choice],
  );
}

export default function MenuItemScreen() {
  const { id, cartLineId } = useLocalSearchParams<{
    id: string;
    cartLineId?: string;
  }>();

  const item = menuCatalog.find((menuItem) => menuItem.id === id);
  const dispatch = useAppDispatch();

  // Find the existing cart line when the customer is editing.
  const editingItem = useAppSelector((state) =>
    state.cart.items.find(
      (entry) => entry.cartLineId === cartLineId && entry.id === id,
    ),
  );

  // Load saved choices when editing an existing item.
  const [side, setSide] = useState<string | null>(
    editingItem ? editingItem.customization.side : item?.sideChoices[0] ?? null,
  );

  const [drink, setDrink] = useState<string | null>(
    editingItem
      ? editingItem.customization.drink
      : item?.drinkChoices[0]?.name ?? null,
  );

  const [extras, setExtras] = useState<string[]>(
    editingItem?.customization.extras ?? [],
  );

  const [removedIngredients, setRemovedIngredients] = useState<string[]>(
    editingItem?.customization.removedIngredients ?? [],
  );

  const [quantity, setQuantity] = useState(
    editingItem?.quantity ?? 1,
  );

  if (!item) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F7F6F2] px-6">
        <Text className="text-xl font-extrabold text-[#182235]">We couldn’t find that menu item.</Text>
        <Pressable onPress={() => router.back()} className="mt-5">
          <Text className="font-bold text-[#C8102E]">Go back</Text>
        </Pressable>
      </View>
    );
  }
   
  const menuItem = item;
  const selectedDrink = item.drinkChoices.find( (choice) => choice.name === drink, );

  const extrasPrice = item.extras.filter((extra) => extras.includes(extra.name)).reduce((sum, extra) => sum + extra.price, 0);

  // The side is included in the base price; drinks and extras may cost more.
  const unitPrice = item.price + (selectedDrink?.price ?? 0) + extrasPrice;
  const totalPrice = unitPrice * quantity;

  // saves an edited item or add a new item to the cart.
  function addCustomizedItem() {
    const customization = {
      side,
      drink,
      extras,
      removedIngredients,
    };
     
    // update the existing cart line when editing.
    if (editingItem) {
      dispatch(
        updateCartItem({
          cartLineId: editingItem.cartLineId,
          price: unitPrice,
          quantity,
          customization,
        }),
      );
    } else {
      dispatch(
        addToCart({
          id: menuItem.id,
          name: menuItem.name,
          emoji: menuItem.emoji,
          price: unitPrice,
          customization,
        }),
      );
    }

    router.push("/cart");
  }

  return (
    <View className="flex-1 bg-[#F7F6F2]">
      <ScrollView
        contentContainerClassName="px-5 pb-8 pt-14"
        showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => router.back()} className="mb-5 self-start">
          <Text className="font-semibold text-[#C8102E]">← Back to menu</Text>
        </Pressable>

        {/* Display the food photo using the URL from the catalogue. */}
         <Image
              source={menuImages[item.id]}
              className="h-52 w-full rounded-3xl"
              resizeMode="cover"
              accessibilityLabel={item.name} />

        <Text className="mt-5 text-xs font-black tracking-widest text-[#C8102E]">{item.badge}</Text>
        <Text className="mt-1 text-3xl font-black text-[#182235]">{item.name}</Text>
        <Text className="mt-2 leading-5 text-[#626873]">{item.description}</Text>
        <Text className="mt-3 text-xl font-extrabold text-[#182235]">From R {item.price.toFixed(2)}</Text>

        {item.sideChoices.length > 0 && (
          <View className="mt-6 rounded-3xl bg-white p-5">
            <Text className="mb-1 text-lg font-extrabold text-[#182235]">Choose a side</Text>
            <Text className="mb-4 text-sm text-[#626873]">One side is included in the price.</Text>

            {item.sideChoices.map((choice) => (
              <Pressable
                key={choice}
                onPress={() => setSide(choice)}
                className={`mb-2 rounded-2xl border p-4 ${
                  side === choice
                    ? "border-[#C8102E] bg-[#FFF8E3]"
                    : "border-[#E8E5DE] bg-white"
                }`}
              >
                <Text className="font-semibold text-[#182235]">
                  {side === choice ? "● " : "○ "}
                  {choice}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        <View className="mt-4 rounded-3xl bg-white p-5">
          <Text className="mb-4 text-lg font-extrabold text-[#182235]"> Choose a drink</Text>

          {item.drinkChoices.map((choice) => (
            <Pressable
              key={choice.name}
              onPress={() => setDrink(choice.name)}
              className={`mb-2 rounded-2xl border p-4 ${
                drink === choice.name
                  ? "border-[#C8102E] bg-[#FFF8E3]"
                  : "border-[#E8E5DE] bg-white"
              }`}>
              <Text className="font-semibold text-[#182235]">
                {drink === choice.name ? "● " : "○ "}
                {choice.name}
                {choice.price > 0 ? `  + R ${choice.price.toFixed(2)}` : ""}
              </Text>
            </Pressable>
          ))}
        </View>

        <View className="mt-4 rounded-3xl bg-white p-5">
          <Text className="mb-4 text-lg font-extrabold text-[#182235]">Add extras</Text>

          {item.extras.map((extra) => (
            <Pressable
              key={extra.name}
              onPress={() => toggleListChoice(extra.name, extras, setExtras)}
              className="mb-3 flex-row items-center justify-between">
              <Text className="font-semibold text-[#182235]">
                {extras.includes(extra.name) ? "☑ " : "□ "}
                {extra.name}
              </Text>
              <Text className="font-bold text-[#C8102E]">+ R {extra.price.toFixed(2)}</Text>
            </Pressable>
          ))}
        </View>

        <View className="mt-4 rounded-3xl bg-white p-5">
          <Text className="mb-4 text-lg font-extrabold text-[#182235]"> Remove ingredients </Text>

          {item.ingredients.map((ingredient) => (
            <Pressable
              key={ingredient}
              onPress={() =>
                toggleListChoice(
                  ingredient,
                  removedIngredients,
                  setRemovedIngredients,
                )
              }
              className="mb-3">
              <Text className="font-semibold text-[#182235]">{removedIngredients.includes(ingredient) ? "☑ " : "□ "}No {ingredient}</Text>
            </Pressable>
          ))}
        </View>

        <View className="mt-4 flex-row items-center justify-between rounded-3xl bg-white p-5">
          <Text className="text-lg font-extrabold text-[#182235]">Quantity</Text>

          <View className="flex-row items-center">
            <Pressable
              onPress={() => setQuantity((current) => Math.max(1, current - 1))}
              className="h-10 w-10 items-center justify-center rounded-full bg-[#FFF0B3]">
              <Text className="text-xl font-bold text-[#182235]">−</Text>
            </Pressable>

            <Text className="mx-4 font-bold text-[#182235]">{quantity}</Text>

            <Pressable
              onPress={() => setQuantity((current) => current + 1)}
              className="h-10 w-10 items-center justify-center rounded-full bg-[#FFF0B3]">
              <Text className="text-xl font-bold text-[#182235]">+</Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={addCustomizedItem}
          className="mt-5 items-center rounded-2xl bg-[#C8102E] px-5 py-4">
          <Text className="font-bold text-white">{editingItem ? "Save changes" : "Add to bag"} · R {totalPrice.toFixed(2)}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}