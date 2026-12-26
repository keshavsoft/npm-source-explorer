const DEFAULT_OWNER = "keshavsoft";

function resolveOwner(options = {}) {
  return options.all ? null : (options.owner ?? DEFAULT_OWNER);
}

function matchesOwner(repo, owner) {
  const repoUrl = String(repo.repoUrl || repo.url || "").toLowerCase();
  return repoUrl.includes(`github.com/${owner.toLowerCase()}/`);
}

export function filterByOwner(repositories, options = {}) {
  const owner = resolveOwner(options);
  if (!owner) {
    return repositories;
  }
  return repositories.filter((repo) => matchesOwner(repo, owner));
}
