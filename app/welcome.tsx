import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

export default function WelcomeScreen() {

  return (
    <SafeAreaView className="flex-1 bg-[#F7F6F2]">
      <ScrollView contentContainerClassName="grow items-center justify-center p-5"
                   showsVerticalScrollIndicator={false}>

        {/* Keeps the welcome content centered on larger screens.  */}
        <View className="w-full max-w-[420px]">

          {/* Wimpy branding */}
          <View className="mb-6 items-center">
            <Text className="text-4xl font-black text-[#C8102E]">Burger Craft</Text>
            <View className="mt-2 h-1 w-12 rounded-full bg-[#FFD21C]" />
          </View>

          {/* Use the downloaded food photo with explicit dimensions. */}
         <View className="h-60 w-full overflow-hidden rounded-3xl">
          <Image
               source={require("../assets/images/classic-burger.jpg")}
               style={{ width: "100%", height: "100%" }}
               resizeMode="cover"
               accessibilityLabel="Classic burger" />
          </View>

          {/* Welcome message */}
          <View className="mt-6 items-center">
            <Text className="text-center text-3xl font-extrabold text-[#182235]">Good food. Good times.</Text>
            <Text className="mt-3 text-center text-base leading-6 text-[#626873]">Discover your favourite meals, customise your order and enjoy.</Text>
          </View>

          {/* Start registration for new customers. */}
           <Pressable
              onPress={() => router.push("/sign-up")}
              className="mt-7 items-center rounded-full bg-[#C8102E] py-4">
           <Text className="font-bold text-white">Get Started</Text>
         </Pressable>

       {/* Allow existing customers to log in. */}
         <Pressable
              onPress={() =>router.push({
                    pathname: "/sign-up",
                    params: { mode: "sign-in" },})}
               className="mt-4 flex-row items-center justify-center py-3">
             <Text className="text-[#626873]">Already have an account?{" "}</Text>
           <Text className="font-bold text-[#C8102E]">Sign in</Text>
          </Pressable>

          {/* Registration navigation */}
          <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/sign-up")}
              className="mt-4 items-center py-3">
            <Text className="font-semibold text-[#C8102E]">Create an account</Text>
          </Pressable>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}