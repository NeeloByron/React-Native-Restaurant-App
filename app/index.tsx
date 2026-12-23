import { useMemo, useState  } from "react";
import { Pressable, ScrollView, Text, TextInput, View, Image } from "react-native";
import { useRouter } from "expo-router";
import { addToCart } from "../src/features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "../src/store/hooks";
import { menuCatalog } from "../src/features/menu/catalog";
import { menuImages } from "../src/features/menu/menuImages";

const categories = ["All", "Burgers", "Breakfast", "Sides", "Drinks"] as const;
type Category = (typeof categories)[number];

export default function MenuScreen() {
  const [category, setCategory] = useState<Category>("All");
  const [search, setSearch] = useState("");
  const bagCount = useAppSelector((state) => state.cart.items.reduce((total, item) => total + item.quantity, 0),);

  const router = useRouter();
  const dispatch = useAppDispatch();

  const visibleFood = useMemo(() => {
    const query = search.trim().toLowerCase();

    return menuCatalog.filter((item) => {
      const matchesCategory =
        category === "All" || item.category === category;
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [category, search]);

  return (
    <View className="flex-1 bg-[#F7F6F2]">
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-10 pt-14"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View className="mb-7 flex-row items-center justify-between">
          <View>
            <Text className="text-xs font-extrabold tracking-widest text-[#C8102E]">GOOD FOOD. GOOD TIMES.</Text>
            <Text className="mt-1 text-4xl font-black text-[#182235]">Wimpy</Text>
            <Pressable onPress={() => router.push("/sign-up")} accessibilityRole="button">
              <Text className="mt-1 text-sm font-semibold text-[#C8102E]">Create account / Sign in</Text>
            </Pressable>
          </View>

          <Pressable
             onPress={() => router.push("/cart" as never)}
             className="h-12 w-12 items-center justify-center rounded-full bg-[#FFD21C]">
           <Text className="text-xl">🛍️</Text>
           {bagCount > 0 && (
            <View className="absolute -right-1 -top-1 min-w-5 items-center rounded-full bg-[#C8102E] px-1">
             <Text className="text-xs font-bold text-white">{bagCount}</Text>
            </View>
            )}
          </Pressable>
        </View>

        <Pressable
          onPress={() => router.push("/orders")}
          className="mb-5 self-start rounded-full bg-white px-4 py-2">
          <Text className="font-bold text-[#182235]">My orders</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push("/profile" as never)}
          className="mb-5 self-start rounded-full bg-white px-4 py-2">
          <Text className="font-bold text-[#182235]">My profile</Text>
        </Pressable>

        <Text className="text-2xl font-extrabold text-[#182235]">What are you craving?</Text>
        <Text className="mb-5 mt-1 text-sm text-[#626873]">Fresh favourites, ready when you are.</Text>

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search burgers, sides, drinks..."
          placeholderTextColor="#858A92"
          className="rounded-2xl border border-[#E8E5DE] bg-white px-4 py-4 text-[#182235]"
          returnKeyType="search"/>

        <ScrollView
          horizontal
          className="mt-5"
          contentContainerClassName="pb-5"
          showsHorizontalScrollIndicator={false}>
          {categories.map((item) => {
            const selected = category === item;

            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                className={`mr-2 rounded-full px-5 py-3 ${
                  selected ? "bg-[#C8102E]" : "bg-[#FFF0B3]"}`}>
                <Text className={`font-bold ${selected ? "text-white" : "text-[#182235]"}`}>{item}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-xl font-extrabold text-[#182235]">Customer favourites</Text>
          <Text className="text-xs text-[#626873]">{visibleFood.length} items</Text>
        </View>

        {visibleFood.map((item) => (
          <View
            key={item.id}
            className="mb-3 flex-row items-center rounded-3xl bg-white p-3">
            {/* Display the local food photo for this menu item. */}
<Image
  source={menuImages[item.id]}
  style={{
    width: 96,
    height: 96,
    borderRadius: 16,
  }}
  resizeMode="cover"
  accessibilityLabel={item.name}
/>

            <View className="flex-1 px-3">
              <Text className="text-[10px] font-black tracking-widest text-[#C8102E]">{item.badge}</Text>
              <Text className="mt-1 text-base font-extrabold text-[#182235]">{item.name}</Text>
              <Text className="mt-1 text-xs leading-4 text-[#626873]">{item.description}</Text>
              <Text className="mt-2 font-extrabold text-[#182235]">R {item.price.toFixed(2)}</Text>
              <Pressable
                       onPress={() => router.push(`/item/${item.id}` as never)}
                       className="mt-2 self-start">
                 <Text className="text-xs font-bold text-[#C8102E]">View details & customize →</Text>
                </Pressable>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add ${item.name}`}
              onPress={() => dispatch(
                addToCart({
                            id: item.id,
                            name: item.name,
                            price: item.price,
                            emoji: item.emoji,
                }),)}
              className="h-9 w-9 items-center justify-center rounded-full bg-[#C8102E]">
              <Text className="text-2xl font-semibold text-white">+</Text>
            </Pressable>
          </View>
        ))}

        {visibleFood.length === 0 && (
          <Text className="py-8 text-center text-[#626873]">No food found. Try another search.</Text>
        )}
      </ScrollView>
    </View>
  );
}
