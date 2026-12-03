import React from "react";
import ReactDOM from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import "./styles.css";
import App from "./App";
import Admin from "./Admin";
import "./responsive.css";
import "./mobile-polish.css";
import "./final-mobile.css";

const isAdminPage = /^\/admin(?:\/)?$/.test(window.location.pathname);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {isAdminPage ? <Admin /> : <App />}
    <Analytics />
  </React.StrictMode>
);
