import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles/global.css";
import "./styles/App.css";

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error('Missing root element. Add <div id="root"></div> to index.html.');

createRoot(rootElement).render(<React.StrictMode><App /></React.StrictMode>);
