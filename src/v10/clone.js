import { cloneSiblings } from "git-sibling-cloner";

function mapClonerEvent(event) {
  if (event.stage === "cloning-start" || event.stage === "cloning-finish") {
    return { chapter: 4, ...event };
  }
  if (event.stage === "completed") {
    return event;
  }
  return null;
}

export async function cloneRepositories(repositories, destinationDirectory, options, onProgress) {
  return await cloneSiblings(repositories, destinationDirectory, {
    ...options,
    onProgress: (event) => {
      const mapped = mapClonerEvent(event);
      if (mapped) {
        onProgress(mapped);
      }
    }
  });
}
