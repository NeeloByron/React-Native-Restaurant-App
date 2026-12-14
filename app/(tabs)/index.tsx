import { ScrollView, Text, TextInput, View } from "react-native";

const categories = ["Popular", "Burgers", "Breakfast", "Sides", "Drinks"];

const meals = [
  {
    name: "Classic Wimpy",
    description: "Beef, cheese, lettuce and our signature sauce",
    price: "R 89.90",
    emoji: "🍔",
    tag: "BESTSELLER",
  },
  {
    name: "Cheese Burger",
    description: "A juicy beef patty with melted cheese",
    price: "R 74.90",
    emoji: "🍔",
    tag: "FAVOURITE",
  },
  {
    name: "Onion Rings",
    description: "Golden, crispy and made for sharing",
    price: "R 42.00",
    emoji: "🧅",
    tag: "SIDE",
  },
];

export default function MenuScreen() {
  return (
    <ScrollView className="flex-1 bg-[#F7F6F2]">
      <View className="px-5 pb-8 pt-16">
        <View className="mb-6 flex-row items-center justify-between">
          <View>
            <Text className="text-sm font-medium text-[#555B66]">
              GOOD FOOD. GOOD TIMES.
            </Text>
            <Text className="mt-1 text-3xl font-extrabold text-[#182235]">
              Wimpy
            </Text>
          </View>

          <View className="h-12 w-12 items-center justify-center rounded-full bg-[#FFD21C]">
            <Text className="text-xl">🍟</Text>
          </View>
        </View>

        <Text className="mb-4 text-2xl font-bold text-[#182235]">
          What are you craving?
        </Text>

        <TextInput
          placeholder="Search burgers, sides, drinks..."
          placeholderTextColor="#777"
          className="mb-6 rounded-2xl border border-[#E8E5DE] bg-white px-4 py-4 text-[#182235]"
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mb-7"
        >
          {categories.map((category, index) => (
            <View
              key={category}
              className={`mr-2 rounded-full px-5 py-3 ${
                index === 0 ? "bg-[#C8102E]" : "bg-[#FFF0B3]"
              }`}
            >
              <Text
                className={`font-semibold ${
                  index === 0 ? "text-white" : "text-[#182235]"
                }`}
              >
                {category}
              </Text>
            </View>
          ))}
        </ScrollView>

        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-xl font-bold text-[#182235]">
            Customer favourites
          </Text>
          <Text className="font-semibold text-[#C8102E]">See all</Text>
        </View>

        {meals.map((meal) => (
          <View
            key={meal.name}
            className="mb-4 flex-row overflow-hidden rounded-3xl border border-[#EEEAE2] bg-white p-3"
          >
            <View className="h-28 w-28 items-center justify-center rounded-2xl bg-[#FFF0B3]">
              <Text className="text-5xl">{meal.emoji}</Text>
            </View>

            <View className="flex-1 justify-center pl-4">
              <Text className="mb-1 text-xs font-bold tracking-wide text-[#C8102E]">
                {meal.tag}
              </Text>
              <Text className="text-lg font-bold text-[#182235]">
                {meal.name}
              </Text>
              <Text className="mt-1 text-sm leading-5 text-[#626873]">
                {meal.description}
              </Text>
              <Text className="mt-2 text-base font-extrabold text-[#182235]">
                {meal.price}
              </Text>
            </View>

            <View className="ml-2 h-9 w-9 items-center justify-center self-end rounded-full bg-[#C8102E]">
              <Text className="text-xl font-bold text-white">+</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}