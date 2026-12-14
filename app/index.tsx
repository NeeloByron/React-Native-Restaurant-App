import { Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-[#F7F6F2]">
      <View className="rounded-3xl bg-white p-8">
        <Text className="text-xs font-bold tracking-widest text-[#C8102E]">
          GOOD FOOD. GOOD TIMES.
        </Text>

        <Text className="mt-3 text-4xl font-extrabold text-[#182235]">
          Wimpy
        </Text>

        <Text className="mt-2 text-base text-[#626873]">
          Restaurant app setup
        </Text>
      </View>
    </View>
  );
}