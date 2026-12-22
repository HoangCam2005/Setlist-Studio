import { Provider } from "react-redux";
import { store } from "./store";
import { HashRouter } from "react-router-dom";
import { createRoot } from "react-dom/client";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <HashRouter>
      <App />
    </HashRouter>
  </Provider>,
);
