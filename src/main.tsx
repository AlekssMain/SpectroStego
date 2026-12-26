import ReactDOM from "react-dom/client";
import "@fontsource/jetbrains-mono/cyrillic-400.css";
import "@fontsource/jetbrains-mono/cyrillic-500.css";
import "@fontsource/jetbrains-mono/cyrillic-600.css";
import "@fontsource/jetbrains-mono/cyrillic-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@fontsource/jetbrains-mono/latin-600.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import "./index.css";
import App from "./App";
import { HelpWindow } from "./components/HelpWindow";

const isHelp = new URLSearchParams(window.location.search).get("view") === "help";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(isHelp ? <HelpWindow /> : <App />);
