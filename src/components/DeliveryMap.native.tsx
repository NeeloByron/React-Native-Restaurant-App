import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View, } from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";

type Coordinates = {
  latitude: number;
  longitude: number;
};

type Props = {
  onLocationChange: (location: Coordinates) => void;
};

export default function DeliveryMap({ onLocationChange }: Props) {
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Request the customer's location only when they tap the button.
  async function useCurrentLocation() {
    setLoading(true);
    setMessage("");

    try {
      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== "granted") {
        setMessage("Location permission was denied. You can enter your address manually.");
        return;
      }

      const position = await Location.getCurrentPositionAsync({});
      const coordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      setLocation(coordinates);
      onLocationChange(coordinates);
    } catch {
      setMessage("Could not get your location. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Let the customer adjust the delivery pin.
  function updatePin(coordinates: Coordinates) {
    setLocation(coordinates);
    onLocationChange(coordinates);
  }

  return (
    <View className="gap-3">
      <Text className="text-lg font-bold text-[#182235]"> Confirm delivery location </Text>

      {location && (
        <View className="h-56 overflow-hidden rounded-3xl">
          <MapView
               style={{ width: "100%", height: "100%" }}
               region={{
                   ...location,
                   latitudeDelta: 0.01,
                  longitudeDelta: 0.01,}}

                onPress={(event) => updatePin(event.nativeEvent.coordinate)}>
              <Marker
                 coordinate={location}
                 draggable
                 onDragEnd={(event) => updatePin(event.nativeEvent.coordinate) } />
          </MapView>
        </View>
      )}

      <Pressable
          accessibilityRole="button"
          onPress={useCurrentLocation}
          disabled={loading}
          className="h-14 flex-row items-center justify-center gap-2 rounded-full bg-[#FFF0B3]">
        {loading && <ActivityIndicator color="#C8102E" />}
        <Text className="font-bold text-[#182235]">{loading ? "Getting location..." : "Use current location"}</Text>
      </Pressable>

      {message !== "" && (
        <Text className="text-sm text-[#C8102E]">{message}</Text>
      )}
    </View>
  );
}