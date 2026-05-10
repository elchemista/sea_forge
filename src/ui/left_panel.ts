export function createLeftPanel(container: HTMLElement, onAddHull: () => void) {
  container.innerHTML = `
    <section class="panel-section">
      <h2>Add</h2>
      <button class="panel-action" id="left-add-hull" type="button">Boat hull</button>
      <button class="panel-action muted" type="button" disabled>Cube</button>
      <button class="panel-action muted" type="button" disabled>Cylinder</button>
      <button class="panel-action muted" type="button" disabled>Water</button>
    </section>
    <section class="panel-section">
      <h2>Model</h2>
      <p class="compact-copy">Parametric hull editing backed by Rust core API v1.</p>
    </section>
  `;

  container.querySelector("#left-add-hull")?.addEventListener("click", onAddHull);
}
