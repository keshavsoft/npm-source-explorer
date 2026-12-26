# Architecture & Source Layout

<p align="center">
  <a href="./README.md">README</a> •
  <a href="https://www.npmjs.com/package/depclone">npm</a> •
  <a href="https://github.com/keshavsoft/npm-source-explorer">GitHub</a> •
  <a href="https://keshavsoft.github.io/npm-source-explorer/">Docs Site</a>
</p>

---

## Architecture Philosophy

`depclone` (package `npm-source-explorer` / `depclone` v1.10.1) is organized so the code reads like the story it executes:

1. **Resolve** the dependency tree into canonical Git repositories (`npm-repo-resolver`).
2. **Filter** those repositories to the target GitHub owner (default: `keshavsoft`, or all when `options.all` is `true`).
3. **Clone** the resulting repositories shallowly as sibling folders (`git-sibling-cloner`).

Earlier engines (`v8` monolithic 4-act engine and `v9` unfiltered decoupled orchestrator) remain available via subpath exports for backwards compatibility.

---

## Directory Overview

```text
npm-source-explorer/
├── cli/
│   └── index.js             # CLI entry point (bins: depclone, npm-source-explorer, nsex)
├── docs/
│   ├── .nojekyll            # GitHub Pages config
│   └── index.html           # Documentation site
├── src/
│   ├── index.js             # Root export (re-exports src/v10/index.js)
│   ├── v10/                 # Current V10 Engine (3-stage story with owner filter)
│   │   ├── index.js         # Orchestrator: explore() & createProgressReporter()
│   │   ├── resolve.js       # Stage 1: resolveRepositories() & mapResolverEvent()
│   │   ├── filterByOwner.js # Stage 2: filterByOwner(), resolveOwner(), matchesOwner()
│   │   └── clone.js         # Stage 3: cloneRepositories() & mapClonerEvent()
│   ├── v9/                  # V9 Engine (decoupled orchestrator without owner filter)
│   │   └── index.js
│   └── v8/                  # Historical V8 monolithic 4-act engine
│       ├── 1-gatekeeper/
│       ├── 2-cartographer/
│       ├── 3-detective/
│       ├── 4-builder/
│       └── index.js
├── test/                    # Unit tests (node --test)
├── package.json             # Package metadata, bins, scripts & exports
├── README.md                # User guide & story
└── STRUCTURE.md             # This architecture reference
```

---

## V10 Engine Breakdown

### `src/v10/index.js` — The Orchestrator
- `createProgressReporter(options)`: Returns `options.onProgress` if provided, or a no-op function.
- `explore(packageSpec, destinationDirectory, options)`: Runs the 3 stages in order:
  1. `resolveRepositories(packageSpec, onProgress)`
  2. `filterByOwner(repositories, options)`
  3. `cloneRepositories(targetRepos, destinationDirectory, options, onProgress)`
- Re-exports `resolveDependencyRepos` and `cloneSiblings`.

### `src/v10/resolve.js` — Stage 1: The Resolver
- `mapResolverEvent(event)`: Translates `npm-repo-resolver` act/stage events (`act: 1/2/3`) into chaptered progress events (`chapter: 1/2/3`).
- `resolveRepositories(packageSpec, onProgress)`: Invokes `resolveDependencyRepos` and forwards mapped events.

### `src/v10/filterByOwner.js` — Stage 2: The Owner Filter
- `resolveOwner(options)`: Returns `null` when `options.all` is truthy, otherwise `options.owner ?? "keshavsoft"`.
- `matchesOwner(repo, owner)`: Case-insensitively checks whether `repo.repoUrl` or `repo.url` includes `github.com/<owner>/`.
- `filterByOwner(repositories, options)`: Returns all repos when no owner is set, or only matching repos otherwise.

### `src/v10/clone.js` — Stage 3: The Builder
- `mapClonerEvent(event)`: Tags `cloning-start` / `cloning-finish` events with `chapter: 4` and passes through `completed`.
- `cloneRepositories(repositories, destinationDirectory, options, onProgress)`: Invokes `cloneSiblings` with the filtered repository list and forwards mapped events.

---

## Data Contract Between Stages

`resolveRepositories()` returns (and `filterByOwner()` / `cloneRepositories()` consume) an array of repository descriptors:

```json
[
  {
    "name": "npm-repo-resolver",
    "version": "1.4.1",
    "repoUrl": "https://github.com/keshavsoft/npm-repo-resolver",
    "cloneUrl": "https://github.com/keshavsoft/npm-repo-resolver.git",
    "folder": "npm-repo-resolver",
    "isInferred": false
  }
]
```

---

## Subpath Exports

| Import | File | Engine |
| :--- | :--- | :--- |
| `"depclone"` | `src/index.js` | V10 (3-stage with owner filter) |
| `"depclone/v10"` | `src/v10/index.js` | V10 (3-stage with owner filter) |
| `"depclone/v9"` | `src/v9/index.js` | V9 (decoupled, no owner filter) |
| `"depclone/v8"` | `src/v8/index.js` | V8 (monolithic 4-act) |
