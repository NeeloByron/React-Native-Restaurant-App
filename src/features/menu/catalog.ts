export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: "Burgers" | "Sides";
  emoji: string;
  badge: string;
  imageUrl: string;
  ingredients: string[];
  sideChoices: string[];
  drinkChoices: { name: string; price: number }[];
  extras: { name: string; price: number }[];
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
    imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=85",
    badge: "BESTSELLER",
    ingredients: ["Beef patty", "Chess","Lettuce", "Tomato", "Signature sauce"],
    sideChoices: ["Chips", "Side salad", "Onion rings"],
    drinkChoices: [
     { name: "No drink", price: 0 },
     { name: "Coke", price: 20 },
     { name: "Water", price: 15 },
    ],
    extras: [
      { name: "Extra chesse", price: 8 },
      { name: "Extra sauce", price: 5 },
    ]
  },
  {
    id: "cheese-burger",
    name: "Cheese Burger",
    description: "Juicy beef patty with melted cheese",
    price: 74.9,
    category: "Burgers",
    emoji: "🍔",
    imageUrl: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&q=85",
    badge: "FAVOURITE",
    ingredients: ["Beef patty", "Cheese", "Pickles", "Burger sauce"],
    sideChoices: ["Chips", "Side salad", "Onion rings"],
    drinkChoices: [
      { name: "No drink", price: 0 },
      { name: "Coke", price: 20 },
      { name: "Water", price: 15 },
    ],
    extras: [
      { name: "Extra cheese", price: 8 },
      { name: "Extra sauce", price: 5 },
    ]
  },
  {
    id: "onion-rings",
    name: "Onion Rings",
    description: "Golden, crispy and made for sharing",
    price: 42,
    category: "Sides",
    emoji: "🧅",
    imageUrl: "https://images.unsplash.com/photo-1639024471283-03518883512d?auto=format&fit=crop&w=1200&q=85",
    badge: "SIDE",
    ingredients: ["Onion", "Crispy coating"],
    sideChoices: [],
    drinkChoices: [
      { name: "No drink", price: 0 },
      { name: "Coke", price: 20 },
      { name: "Water", price: 15 },
    ],
    extras: [{ name: "Dipping sauce", price: 5 }],
  },
];
