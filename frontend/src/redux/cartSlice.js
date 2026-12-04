import { createSlice } from "@reduxjs/toolkit";

const getCartOwner = (user) => {
  const identifier = user?.id ?? user?.email;
  return identifier == null ? null : String(identifier).toLowerCase();
};

const getCartStorageKey = (owner) =>
  owner ? `cartItems:user:${encodeURIComponent(owner)}` : "cartItems:guest";

const loadCart = (owner) => {
  const storageKey = getCartStorageKey(owner);
  const data = localStorage.getItem(storageKey);

  if (!data) return [];

  try {
    const cart = JSON.parse(data);
    return Array.isArray(cart) ? cart : [];
  } catch {
    localStorage.removeItem(storageKey);
    return [];
  }
};

const saveCart = (owner, cartItems) => {
  localStorage.setItem(getCartStorageKey(owner), JSON.stringify(cartItems));
};

const loadInitialState = () => {
  let owner = null;

  try {
    const session = JSON.parse(localStorage.getItem("authSession"));
    if (session?.access && session?.user) {
      owner = getCartOwner(session.user);
    }
  } catch {
    owner = null;
  }

  // The old shared cart has no reliable owner, so discard it rather than
  // exposing one account's items to another.
  localStorage.removeItem("cartItems");

  return {
    owner,
    cartItems: loadCart(owner),
  };
};

const initialState = loadInitialState();

const cartSlice = createSlice({
  name: "cart",

  initialState,

  reducers: {
    setCartOwner: (state, action) => {
      state.owner = getCartOwner(action.payload);
      state.cartItems = loadCart(state.owner);
    },

    addToCart: (state, action) => {
      const existingItem = state.cartItems.find(
        (item) => item.id === action.payload.id
      );

      if (existingItem) {
        existingItem.quantity += action.payload.quantity;
      } else {
        state.cartItems.push(action.payload);
      }

      saveCart(state.owner, state.cartItems);
    },

    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter(
        (item) => item.id !== action.payload
      );

      saveCart(state.owner, state.cartItems);
    },

    increaseQuantity: (state, action) => {
      const item = state.cartItems.find(
        (item) => item.id === action.payload
      );

      if (item) {
        item.quantity++;
      }

      saveCart(state.owner, state.cartItems);
    },

    decreaseQuantity: (state, action) => {
      const item = state.cartItems.find(
        (item) => item.id === action.payload
      );

      if (item && item.quantity > 1) {
        item.quantity--;
      }

      saveCart(state.owner, state.cartItems);
    },

    clearCart: (state) => {
      state.cartItems = [];

      saveCart(state.owner, state.cartItems);
    },
  },
});

export const {
  setCartOwner,
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
