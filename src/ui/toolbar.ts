export function createToolbar(container: HTMLElement, onAddHull: () => void) {
  container.innerHTML = `
    <div class="brand">
      <span class="brand-mark"></span>
      <span>SeaForge</span>
    </div>
    <div class="toolbar-actions" aria-label="Editor tools">
      <button class="tool-button active" type="button">Select</button>
      <button class="tool-button" type="button">Move</button>
      <button class="tool-button" type="button">Rotate</button>
      <button class="tool-button" type="button">Scale</button>
      <button class="primary-button" id="add-hull-button" type="button">Add Hull</button>
    </div>
    <div class="bridge-note">API v1</div>
  `;

  container.querySelector("#add-hull-button")?.addEventListener("click", onAddHull);
}
