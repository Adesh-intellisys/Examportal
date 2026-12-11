import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
<<<<<<< HEAD
import App from "./App";

createRoot(document.getElementById("root")).render(
	<StrictMode>
		<App />
	</StrictMode>
);
=======
import App from "./App.jsx";
import "./styles/global.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
>>>>>>> origin/shraddha
