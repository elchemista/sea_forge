# SeaForge

I looked at all the open source boat design software I could find, and I did not find anything good enough for what I want to build.

I need to build my own trimaran, so I am starting by building the software first.

SeaForge is that project: a practical boat design tool made for designing real hulls, starting with parametric trimaran and boat modeling instead of trying to become a full generic CAD system on day one.

The first goal is simple: open the app, see a boat hull in 3D, change the important numbers, and immediately understand how the shape and basic floating behavior change.

## What This Is

SeaForge is a desktop boat design application.

The visual editor is built with plain TypeScript and Three.js. The boat logic is built in Rust. Tauri connects the two.

The long-term idea is to keep the core clean enough that Elixir can later be integrated for orchestration, storage, collaboration, project management, remote services, or automation without rewriting the whole application.

```text
Three.js = visual editor
Rust = boat brain
Tauri = desktop bridge
JSON schemas = public API contract
Elixir later = orchestration and services
```

## Why Not Start With CAD?

Because I do not need a generic CAD clone first.

I need a tool that understands boats:

- hull length
- beam
- draft
- displacement
- waterline
- buoyancy
- center of buoyancy
- stations
- hull fullness
- bow and stern shape
- eventually amas, beams, rig, deck, rudder, daggerboard, and trimaran-specific layout

So the first version is a boat-specific parametric editor. Sliders and numeric inputs come before free vertex editing.

## Current MVP

The app currently starts as a 3D editor with:

- orbit camera
- grid floor
- water plane
- generated hull mesh
- editable hull parameters
- live Rust-powered hull regeneration
- basic hydrostatics result
- float/sink status

The first editable parameters are:

- length
- beam
- draft
- hull height
- bow sharpness
- stern width
- hull roundness
- number of stations
- boat weight
- water density

## Project Architecture

The important rule is that the real boat logic does not live in the UI.

The Rust core is separate from Tauri so it can later be used by other adapters, including an Elixir-facing process or service.

```text
sea_forge/
├─ api/schemas/v1/
│  └─ public JSON API contracts
│
├─ src/
│  ├─ scene/        Three.js viewport, camera, lights, controls
│  ├─ state/        editor state and API calls
│  ├─ types/        TypeScript copies of public API DTOs
│  └─ ui/           toolbar and editor panels
│
└─ src-tauri/
   ├─ crates/sea_forge_core/
   │  └─ src/
   │     ├─ api/v1/     public Rust request/response DTOs
   │     ├─ geometry/   hull mesh generation
   │     ├─ hydro/      buoyancy and waterline calculations
   │     └─ project/    project model for future save/load
   │
   └─ src/commands.rs   thin Tauri adapter
```

## Public API

The public API is deliberately plain JSON.

That means:

- no Tauri types
- no Three.js types
- no UI state
- no filesystem handles
- explicit `apiVersion: "v1"` on requests and responses

The first core functions are:

```rust
generate_hull_v1(request: GenerateHullRequestV1) -> GenerateHullResponseV1
calculate_hydrostatics_v1(request: HydrostaticsRequestV1) -> HydrostaticsResponseV1
```

Tauri only wraps those functions:

```rust
generate_hull(request) -> GenerateHullResponseV1
calculate_hydrostatics(request) -> HydrostaticsResponseV1
```

This is intentional. Later, Elixir should be able to call the same core contract through a Port, sidecar process, HTTP adapter, or background job system.

## Development

Install dependencies:

```bash
bun install
```

Run the desktop app:

```bash
bun run tauri dev
```

Build the frontend:

```bash
bun run build
```

Check Rust:

```bash
cd src-tauri
cargo check
cargo test -p sea_forge_core
```

## Near-Term Roadmap

1. Save and load project JSON.
2. Improve the hull generator for trimaran work.
3. Add amas and crossbeam layout.
4. Add mesh-based hydrostatics instead of rough parametric estimates.
5. Export OBJ, STL, and GLB.
6. Add an Elixir-facing adapter using the same `api/schemas/v1` contracts.
