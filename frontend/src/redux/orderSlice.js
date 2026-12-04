import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  orders: [],
};

const orderSlice = createSlice({
  name: "orders",

  initialState,

  reducers: {
    placeOrder: (state, action) => {
      state.orders.unshift(action.payload);
    },

    setOrders: (state, action) => {
      state.orders = action.payload;
    },

    updateOrderStatus: (state, action) => {
      const { orderId, status } = action.payload;

      const order = state.orders.find(
        (item) => item.orderId === orderId
      );

      if (order) {
        order.status = status;
      }
    },

    replaceOrder: (state, action) => {
      const index = state.orders.findIndex(
        (order) => order.orderId === action.payload.orderId
      );
      if (index !== -1) {
        state.orders[index] = action.payload;
      }
    },

    clearOrders: (state) => {
      state.orders = [];
    },
  },
});

export const {
  placeOrder,
  setOrders,
  updateOrderStatus,
  replaceOrder,
  clearOrders,
} = orderSlice.actions;

export default orderSlice.reducer;