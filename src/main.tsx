import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import {
  ChakraProvider,
  ColorModeScript,
  extendTheme,
  ThemeConfig,
} from "@chakra-ui/react";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { store } from "./store";
import { LanguageProvider } from "./libs/i18n/LanguageContext";
import Component_ErrorBoundary from "./components/Component_ErrorBoundary";

const queryClient = new QueryClient();

const config: ThemeConfig = {
  initialColorMode: "dark",
  useSystemColorMode: false,
};

const colors = {
  brand: {
    900: "var(--circle-bg)",
  },
};

const fonts = {
  heading: "raleway",
  body: "raleway",
};

const theme = extendTheme({
  config,
  colors,
  fonts,
  styles: {
    global: (props: { colorMode: "light" | "dark" }) => ({
      "body.chakra-ui-dark": {
        "--chakra-colors-brand-900": "var(--circle-bg)",
        "--circle-bg": "var(--circle-bg)",
        "--circle-card": "var(--circle-card)",
        "--circle-input": "var(--circle-input)",
        "--circle-border": "var(--circle-border)",
        "--circle-text": "#ffffff",
        "--circle-text-muted": "#9ca3af",
        bg: "var(--circle-bg)",
        color: "#ffffff",
      },
      "body.chakra-ui-light": {
        "--chakra-colors-brand-900": "#f8fafc",
        "--circle-bg": "#ffffff",
        "--circle-card": "#f1f5f9",
        "--circle-input": "#e2e8f0",
        "--circle-border": "#e2e8f0",
        "--circle-text": "#0f172a",
        "--circle-text-muted": "#475569",
        bg: "#f8fafc",
        color: "#0f172a",
      },
      body: {
        bg: props.colorMode === "dark" ? "var(--circle-bg)" : "#f8fafc",
        color: props.colorMode === "dark" ? "#ffffff" : "#0f172a",
      },
    }),
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ColorModeScript initialColorMode={theme.config.initialColorMode} />
    <ChakraProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <LanguageProvider>
          <BrowserRouter>
            <Provider store={store}>
              <Component_ErrorBoundary>
                <App />
              </Component_ErrorBoundary>
              <ToastContainer position="top-right" />
            </Provider>
          </BrowserRouter>
        </LanguageProvider>
      </QueryClientProvider>
    </ChakraProvider>
  </React.StrictMode>
);
