import "primeicons/primeicons.css";
import "primeflex/primeflex.css";
import "./common/styles/knacss.scss";
import "../../node_modules/primereact/resources/themes/lara-light-blue/theme.css";

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { PrimeReactProvider } from "primereact/api";
import PrimereactClientConfig from "./primereact-client-config";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <PrimeReactProvider>
      <PrimereactClientConfig />
      <App />
    </PrimeReactProvider>
  </React.StrictMode>
);
