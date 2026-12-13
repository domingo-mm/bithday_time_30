import { mount } from "svelte";
import "@fontsource/dm-serif-display/400.css";
import "@fontsource/dm-serif-display/400-italic.css";
import "@fontsource-variable/dm-sans";
import "./styles/global.css";
import App from "./App.svelte";

mount(App, { target: document.getElementById("app") });
