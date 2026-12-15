export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: "Burgers" | "Sides";
  emoji: string;
  badge: string;
};

// The server uses this same catalogue to calculate prices. Never trust prices
// sent by the app when placing an order.
export const menuCatalog: MenuItem[] = [
  {
    id: "classic-wimpy",
    name: "Classic Wimpy",
    description: "Beef, cheese, lettuce and signature sauce",
    price: 89.9,
    category: "Burgers",
    emoji: "🍔",
    badge: "BESTSELLER",
  },
  {
    id: "cheese-burger",
    name: "Cheese Burger",
    description: "Juicy beef patty with melted cheese",
    price: 74.9,
    category: "Burgers",
    emoji: "🍔",
    badge: "FAVOURITE",
  },
  {
    id: "onion-rings",
    name: "Onion Rings",
    description: "Golden, crispy and made for sharing",
    price: 42,
    category: "Sides",
    emoji: "🧅",
    badge: "SIDE",
  },
];
