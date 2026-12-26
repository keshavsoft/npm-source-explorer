/**
 * ============================================================================
 * depclone :: V10 Engine
 * ----------------------------------------------------------------------------
 * Decoupled Micro-Ecosystem Orchestrator (with owner filtering):
 *   Stage 1: The Resolver (resolve.js)       - Discover dependency tree
 *   Stage 2: Owner Filter (filterByOwner.js) - Default: github.com/keshavsoft/*
 *   Stage 3: The Builder  (clone.js)         - Shallow-clone sibling repos
 * ============================================================================
 */

import { resolveDependencyRepos } from "npm-repo-resolver";
import { cloneSiblings } from "git-sibling-cloner";
import { resolveRepositories } from "./resolve.js";
import { filterByOwner } from "./filterByOwner.js";
import { cloneRepositories } from "./clone.js";

function createProgressReporter(options = {}) {
  return typeof options.onProgress === "function" ? options.onProgress : () => { };
}

export async function explore(packageSpec, destinationDirectory = process.cwd(), options = {}) {
  const onProgress = createProgressReporter(options);

  const repositories = await resolveRepositories(packageSpec, onProgress);
  const targetRepos = filterByOwner(repositories, options);
  return await cloneRepositories(targetRepos, destinationDirectory, options, onProgress);
}

export { resolveDependencyRepos, cloneSiblings };
export default explore;
