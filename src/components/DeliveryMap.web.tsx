import { Text, View } from "react-native";

type Props = {
  onLocationChange: (location: {
    latitude: number;
    longitude: number;
  }) => void;
};

// a web map implementation.
export default function DeliveryMap(_props: Props) {
  return (
    <View className="rounded-3xl bg-[#FFF0B3] p-4">
      <Text className="text-sm text-[#182235]">Map preview is available on Android and iOS.</Text>
    </View>
  );
}