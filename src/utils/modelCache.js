const cache = new Map();

export function getCachedModel(url) {
  return cache.get(url);
}

export function setCachedModel(url, data) {
  cache.set(url, data);
}

export function clearModelCache() {
  cache.clear();
}
