import { mount } from "svelte";
import App from "./App.svelte";

import "./shared/styles/tokens.css";
import "./styles.css";

mount(App, {
  target: document.getElementById("app"),
});
