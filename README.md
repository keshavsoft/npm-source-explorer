# depclone

<p align="center">
  <strong>Discover, filter, and shallow-clone the upstream Git repositories behind any npm package as sibling folders in your workspace.</strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/depclone"><img src="https://img.shields.io/npm/v/depclone.svg?style=flat-square&color=cb3837" alt="npm version" /></a>
  <a href="https://github.com/keshavsoft/npm-source-explorer"><img src="https://img.shields.io/github/stars/keshavsoft/npm-source-explorer.svg?style=flat-square&logo=github" alt="GitHub stars" /></a>
  <a href="https://github.com/keshavsoft/npm-source-explorer/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/depclone.svg?style=flat-square" alt="license" /></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/node/v/depclone.svg?style=flat-square" alt="node version" /></a>
</p>

<p align="center">
  <a href="https://keshavsoft.github.io/npm-source-explorer/">Documentation</a> •
  <a href="https://www.npmjs.com/package/depclone">npm</a> •
  <a href="https://github.com/keshavsoft/npm-source-explorer">GitHub</a> •
  <a href="./STRUCTURE.md">Architecture</a> •
  <a href="#quick-start">Quick Start</a>
</p>

---

## The Story: From `node_modules` to Authentic Sibling Repos

Opening `node_modules` only shows published artifacts: bundled/minified code, missing tests, and zero commit history. Studying a real ecosystem means cloning its upstream repositories side by side.

`depclone` turns one package name into a ready-to-explore workspace of sibling Git repositories:

```bash
npx depclone depclone
```

Your workspace becomes:

```text
builder/
├── depclone/                  ◄── Root orchestrator repo
├── npm-repo-resolver/         ◄── Dependency tree & Git provenance resolver
├── git-sibling-cloner/        ◄── Shallow sibling cloner
├── npm-repo-resolver-git/     ◄── Git URL helper repo
└── npm-repo-resolver-names/   ◄── Package naming helper repo
```

Open the folder in VS Code (`code .`) to search, read, and debug across the real source code and full Git history.

---

## Quick Start

Run directly with `npx` (also available via the `npm-source-explorer` and `nsex` bin aliases):

```bash
# Clone into the current directory
mkdir builder && cd builder
npx depclone depclone

# Clone into a specific destination folder
npx depclone express ./express-sources

# Check CLI help or version
npx depclone --help
npx depclone --version
```

---

## How It Works: The V10 3-Stage Story

The V10 engine in [`src/v10/`](./src/v10/) splits the pipeline into three small, readable stages:

```text
┌───────────────────────────┐      ┌───────────────────────────┐      ┌───────────────────────────┐
│ Stage 1: resolve.js       │      │ Stage 2: filterByOwner.js │      │ Stage 3: clone.js         │
│ The Resolver              │ ───► │ The Owner Filter          │ ───► │ The Builder               │
│ (npm-repo-resolver)       │      │ (default: keshavsoft)     │      │ (git-sibling-cloner)      │
│ Discover dependency repos │      │ Keep target owner repos   │      │ Shallow-clone as siblings │
└───────────────────────────┘      └───────────────────────────┘      └───────────────────────────┘
```

1. **Stage 1 — Resolve (`src/v10/resolve.js`)**: Calls [`npm-repo-resolver`](https://github.com/keshavsoft/npm-repo-resolver) to map the transitive dependency tree and resolve canonical Git URLs, forwarding progress events as chapters 1–3.
2. **Stage 2 — Filter (`src/v10/filterByOwner.js`)**: Filters the discovered repositories by GitHub owner (default: `keshavsoft`), or keeps all repositories when `options.all` is `true`.
3. **Stage 3 — Clone (`src/v10/clone.js`)**: Calls [`git-sibling-cloner`](https://github.com/keshavsoft/git-sibling-cloner) to shallow-clone (`git clone --depth 1`) the selected repositories side by side, forwarding progress events as chapter 4 and `completed`.

---

## Programmatic API (ESM)

```javascript
import { explore } from "depclone";

// Default: clones github.com/keshavsoft/* repositories
const summary = await explore("depclone", "./builder", {
  timeoutMs: 25000,
  onProgress: (event) => {
    if (event.stage === "resolved") {
      console.log(`Found ${event.totalPackages} packages (${event.uniqueCount} unique repos).`);
    } else if (event.stage === "cloning-finish") {
      console.log(`[${event.index}/${event.total}] ${event.name}: ${event.status}`);
    }
  }
});

// Clone repositories for a different GitHub owner
await explore("express", "./express-sources", { owner: "expressjs" });

// Clone every discovered repository regardless of owner
await explore("express", "./all-sources", { all: true });
```

### Options

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `owner` | `string` | `"keshavsoft"` | Only clone repositories matching `github.com/<owner>/`. |
| `all` | `boolean` | `false` | When `true`, disables owner filtering and clones all discovered repositories. |
| `timeoutMs` | `number` | `25000` | Per-repository clone timeout passed through to `git-sibling-cloner`. |
| `onProgress` | `function` | no-op | Callback receiving chapter/stage progress events across all stages. |

### Exports

- Default & root (`"depclone"`): `src/index.js` → re-exports `src/v10/index.js` (`explore`, `resolveDependencyRepos`, `cloneSiblings`, `default`)
- Subpath exports: `"depclone/v10"`, `"depclone/v9"`, `"depclone/v8"`

---

## Ecosystem & Composability

| Package | Role |
| :--- | :--- |
| [`npm-repo-resolver`](https://github.com/keshavsoft/npm-repo-resolver) | Discovers recursive npm trees and resolves canonical Git remotes. |
| [`git-sibling-cloner`](https://github.com/keshavsoft/git-sibling-cloner) | Shallow-clones a repository manifest into sibling folders. |
| `depclone` | Unified orchestrator adding owner filtering and story-driven progress output. |

You can also compose the underlying packages directly:

```bash
npx npm-repo-resolver express | npx git-sibling-cloner ./sources
```

See [`STRUCTURE.md`](./STRUCTURE.md) for the full module layout.

---

## Requirements

- **Node.js**: `>=20`
- **npm**: Installed and in `PATH`
- **Git**: Installed and in `PATH`

## Development

```bash
npm install
npm run check
npm test
```

## License

[MIT](./LICENSE) © 2026 [KeshavSoft](https://github.com/keshavsoft)
