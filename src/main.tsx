import { createRoot } from "react-dom/client";
import "./index.css";
import "swiper/swiper-bundle.css";
import "flatpickr/dist/flatpickr.css";
import App from "./App.tsx";
import { AppWrapper } from "./components/common/PageMeta.tsx";
import ThemeBootstrap from "./boot/ThemeBootstrap.tsx";
import { Toaster } from 'sonner';

createRoot(document.getElementById("root")!).render(
  <>
    <ThemeBootstrap />
    <AppWrapper>
      <Toaster />
      <App />
    </AppWrapper>
  </>
);
