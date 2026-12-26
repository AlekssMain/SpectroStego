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
import { detectInitialLanguage, I18nProvider } from "./i18n";

const params = new URLSearchParams(window.location.search);
const isHelp = params.get("view") === "help";
const initialLanguage = detectInitialLanguage(isHelp ? params.get("lang") : null);

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <I18nProvider initialLanguage={initialLanguage}>
    {isHelp ? <HelpWindow /> : <App />}
  </I18nProvider>,
);
