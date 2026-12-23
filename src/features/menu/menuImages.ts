import type { ImageSourcePropType } from "react-native";

// Match each menu item ID to its local food photo.
export const menuImages: Record<string, ImageSourcePropType> = {
  "classic-wimpy": require("../../../assets/images/classic-burger.jpg"),
  "cheese-burger": require("../../../assets/images/cheese-burger.jpg"),
  "onion-rings": require("../../../assets/images/onion-rings.jpg"),
};