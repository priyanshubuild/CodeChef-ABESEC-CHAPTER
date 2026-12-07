import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { Toaster } from 'react-hot-toast';
import './index.css'
import './styles/Cinematic.css'
import './styles/ShowcasePages.css'
import './styles/LiquidGlass.css'
import './styles/Polish.css'
import 'lenis/dist/lenis.css';
import ScrollToTop from "./components/ScrollToTop";
import SeoMeta from "./components/SeoMeta";


ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
    <SeoMeta />
    <ScrollToTop />
      <Toaster />
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

