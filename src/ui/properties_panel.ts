import type { HullParamsV1, HydroResultV1 } from "../types/boat";

type NumberField = {
  key: keyof HullParamsV1;
  label: string;
  min: number;
  max: number;
  step: number;
};

const fields: NumberField[] = [
  { key: "length", label: "Length", min: 1, max: 30, step: 0.1 },
  { key: "beam", label: "Beam", min: 0.2, max: 10, step: 0.05 },
  { key: "draft", label: "Draft", min: 0.05, max: 5, step: 0.05 },
  { key: "height", label: "Hull height", min: 0.1, max: 6, step: 0.05 },
  { key: "bowSharpness", label: "Bow sharpness", min: 0, max: 1, step: 0.01 },
  { key: "sternWidth", label: "Stern width", min: 0.05, max: 10, step: 0.05 },
  { key: "roundness", label: "Roundness", min: 0, max: 1, step: 0.01 },
  { key: "stations", label: "Stations", min: 4, max: 64, step: 1 },
  { key: "weightKg", label: "Boat weight", min: 50, max: 20000, step: 25 },
  { key: "waterDensity", label: "Water density", min: 900, max: 1100, step: 1 },
];

export function createPropertiesPanel(
  container: HTMLElement,
  params: HullParamsV1,
  onChange: (params: HullParamsV1) => void,
) {
  container.innerHTML = `
    <section class="panel-section">
      <h2>Hull</h2>
      <div class="field-stack">
        ${fields.map((field) => fieldTemplate(field, params[field.key])).join("")}
      </div>
    </section>
    <section class="panel-section">
      <h2>Hydrostatics</h2>
      <dl class="metrics" id="hydro-metrics"></dl>
    </section>
  `;

  for (const field of fields) {
    const range = container.querySelector<HTMLInputElement>(
      `input[data-range="${field.key}"]`,
    );
    const number = container.querySelector<HTMLInputElement>(
      `input[data-number="${field.key}"]`,
    );

    const update = (rawValue: string) => {
      const value =
        field.key === "stations" ? Math.round(Number(rawValue)) : Number(rawValue);
      const next = { ...params, [field.key]: value };
      params = next;
      if (range) range.value = String(value);
      if (number) number.value = String(value);
      onChange(next);
    };

    range?.addEventListener("input", () => update(range.value));
    number?.addEventListener("change", () => update(number.value));
  }
}

export function updateHydroMetrics(container: HTMLElement, result: HydroResultV1 | null) {
  const metrics = container.querySelector<HTMLElement>("#hydro-metrics");
  if (!metrics) return;

  if (!result) {
    metrics.innerHTML = `<dt>Status</dt><dd>Calculating</dd>`;
    return;
  }

  metrics.innerHTML = `
    <dt>Status</dt><dd class="${result.status}">${result.status}</dd>
    <dt>Submerged volume</dt><dd>${result.submergedVolume.toFixed(2)} m3</dd>
    <dt>Buoyancy force</dt><dd>${(result.buoyancyForce / 1000).toFixed(1)} kN</dd>
    <dt>Waterline draft</dt><dd>${result.estimatedWaterline.toFixed(2)} m</dd>
    <dt>Center of buoyancy</dt><dd>${result.centerOfBuoyancy
      .map((value) => value.toFixed(2))
      .join(", ")}</dd>
  `;
}

function fieldTemplate(field: NumberField, value: number) {
  return `
    <label class="number-field">
      <span>${field.label}</span>
      <div class="field-controls">
        <input data-range="${field.key}" type="range" min="${field.min}" max="${field.max}" step="${field.step}" value="${value}" />
        <input data-number="${field.key}" type="number" min="${field.min}" max="${field.max}" step="${field.step}" value="${value}" />
      </div>
    </label>
  `;
}
