import { Viewport } from "./scene/viewport";
import { calculateHydrostatics, generateHull } from "./state/api";
import { createEditorState } from "./state/editor_state";
import { createLeftPanel } from "./ui/left_panel";
import {
  createPropertiesPanel,
  updateHydroMetrics,
} from "./ui/properties_panel";
import { createToolbar } from "./ui/toolbar";
import "./styles.css";

window.addEventListener("DOMContentLoaded", () => {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;

  app.innerHTML = `
    <div class="editor">
      <header class="top-toolbar" id="top-toolbar"></header>
      <aside class="left-panel" id="left-panel"></aside>
      <main class="viewport-panel">
        <div class="viewport-status" id="viewport-status">Initializing Rust core</div>
        <div class="viewport" id="viewport"></div>
      </main>
      <aside class="right-panel" id="right-panel"></aside>
    </div>
  `;

  const state = createEditorState();
  const toolbar = requireElement<HTMLElement>("#top-toolbar");
  const leftPanel = requireElement<HTMLElement>("#left-panel");
  const rightPanel = requireElement<HTMLElement>("#right-panel");
  const status = requireElement<HTMLElement>("#viewport-status");
  const viewport = new Viewport(requireElement<HTMLElement>("#viewport"));
  let updateTimer = 0;
  let requestSerial = 0;

  const renderFromRust = async () => {
    const serial = ++requestSerial;
    state.busy = true;
    status.textContent = "Calculating hull";
    updateHydroMetrics(rightPanel, null);

    try {
      const [hullResponse, hydroResponse] = await Promise.all([
        generateHull(state.params),
        calculateHydrostatics(state.params),
      ]);

      if (serial !== requestSerial) return;

      viewport.setHull(hullResponse.mesh);
      viewport.setWaterline(state.params);
      state.hydro = hydroResponse.result;
      updateHydroMetrics(rightPanel, state.hydro);
      status.textContent = `Rust core API ${hullResponse.apiVersion}`;
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : String(error);
    } finally {
      state.busy = false;
    }
  };

  const scheduleRender = () => {
    window.clearTimeout(updateTimer);
    updateTimer = window.setTimeout(renderFromRust, 90);
  };

  const resetHull = () => {
    scheduleRender();
  };

  createToolbar(toolbar, resetHull);
  createLeftPanel(leftPanel, resetHull);
  createPropertiesPanel(rightPanel, state.params, (params) => {
    state.params = params;
    scheduleRender();
  });

  renderFromRust();
});

function requireElement<T extends HTMLElement>(selector: string) {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Missing element: ${selector}`);
  }
  return element;
}
