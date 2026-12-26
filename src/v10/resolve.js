import { resolveDependencyRepos } from "npm-repo-resolver";

function mapResolverEvent(event) {
  if (event.act === 1 && event.stage === "validated") {
    return { chapter: 1, stage: "validated", target: event.target };
  }
  if (event.act === 2 && event.stage === "resolving") {
    return { chapter: 2, stage: "resolving", packageSpec: event.packageSpec };
  }
  if (event.act === 2 && event.stage === "tree-mapped") {
    return { chapter: 2, stage: "tree-mapped", count: event.count };
  }
  if (event.act === 3 && event.stage === "resolved") {
    return {
      chapter: 3,
      stage: "resolved",
      totalPackages: event.totalPackages,
      uniqueCount: event.uniqueCount
    };
  }
  return null;
}

export async function resolveRepositories(packageSpec, onProgress) {
  return await resolveDependencyRepos(packageSpec, {
    onProgress: (event) => {
      const mapped = mapResolverEvent(event);
      if (mapped) {
        onProgress(mapped);
      }
    }
  });
}
