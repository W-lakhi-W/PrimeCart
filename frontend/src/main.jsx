import React from "react";
import ReactDOM from "react-dom/client";
//import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";

import App from "./App";
import { store } from "./redux/store";
import { ThemeProvider } from "./theme/ThemeProvider";

import "./index.css";

import { Toaster } from "react-hot-toast";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <App />
        <Toaster
          position="top-right"
          reverseOrder={false}
          toastOptions={{
            style: {
              background: "rgb(var(--color-surface-raised))",
              color: "rgb(var(--color-content-primary))",
              border: "1px solid rgb(var(--color-border))",
            },
          }}
        />
      </ThemeProvider>
    </Provider>
  </React.StrictMode>
);