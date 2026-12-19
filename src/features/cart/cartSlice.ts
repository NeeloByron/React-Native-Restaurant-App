import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type CartCustomization = {
  side: string | null;
  drink: string | null;
  extras: string[];
  removedIngredients: string[];
}
export type CartItem = {
  cartLineId: string;
  id: string;
  name: string;
  price: number;
  emoji: string;
  quantity: number;
  customization: CartCustomization;
};

type AddCartItemPayload = {
  id: string;
  name: string;
  price: number;
  emoji: string;
  quantity?: number;
  customization?: Partial<CartCustomization>;
}

type CartState = {
  items: CartItem[];
  nextCartLineId: number;
};

const initialState: CartState = {
  items: [],
  nextCartLineId: 1,
};

// makes safe default choices for items added before the details screen is built
function getCustomization(customization?: Partial<CartCustomization>): CartCustomization {
  return {
    side: customization?.side ?? null,
    drink: customization?.drink ?? null,
    extras: customization?.extras ?? [],
    removedIngredients: customization?.removedIngredients ?? [],
  };
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart( state, action: PayloadAction<AddCartItemPayload>,) {
      const customization = getCustomization(action.payload.customization);
       // adding the same item with the same choices increases its quantity.
      const existing = state.items.find(
        (item) => item.id === action.payload.id && JSON.stringify(item.customization) === JSON.stringify(customization),
      );

      if (existing) {
        existing.quantity += action.payload.quantity ?? 1;
        return;
    }

      state.items.push({
        cartLineId: String(state.nextCartLineId),
        ...action.payload,
        quantity: action.payload.quantity ?? 1,
        customization,
      });
      state.nextCartLineId += 1;
    },

    increaseQuantity(state, action: PayloadAction<string>) {
      const item =
        state.items.find((entry) => entry.cartLineId === action.payload) ??
        state.items.find((entry) => entry.id === action.payload);

      if (item) item.quantity += 1;
    },

    decreaseQuantity(state, action: PayloadAction<string>) {
      const item =
        state.items.find((entry) => entry.cartLineId === action.payload) ??
        state.items.find((entry) => entry.id === action.payload);

      if (!item) return;

      item.quantity -= 1;

      if (item.quantity <= 0) {
        state.items = state.items.filter(
          (entry) => entry.cartLineId !== item.cartLineId,
        );
      }
    },

    removeFromCart(state, action: PayloadAction<string>) {
      const line = state.items.find(
        (entry) => entry.cartLineId === action.payload,
      );
      
      state.items = line ? state.items.filter((entry) => entry.cartLineId !== line.cartLineId) : state.items.filter((entry) => entry.id !== action.payload);
    },

    clearCart(state) {
      state.items = [];
    },

    // Save updated choices and merge matching cart lines.
    updateCartItem(
      state,
      action: PayloadAction<{
                cartLineId: string;
                price: number;
                quantity: number;
                customization: CartCustomization; }>,
    ) {
  const { cartLineId, price, quantity, customization } = action.payload;

  const item = state.items.find((entry) => entry.cartLineId === cartLineId, );

  if (!item) return;

  const matchingItem = state.items.find(
      (entry) =>
         entry.cartLineId !== cartLineId &&
         entry.id === item.id &&
         JSON.stringify(entry.customization) === JSON.stringify(customization),
  );

  // Combine quantities if another line has the same choices.
  if (matchingItem) {
    // use the quanity selected on the editing screen.
    matchingItem.quantity += quantity;

       state.items = state.items.filter(
        (entry) => entry.cartLineId !== cartLineId,
      );

      return;
    }

     item.price = price;
     item.quantity = quantity;
     item.customization = customization;
    },
  },
});

export const { addToCart, increaseQuantity, decreaseQuantity, removeFromCart, updateCartItem, clearCart, } = cartSlice.actions;

export default cartSlice.reducer;