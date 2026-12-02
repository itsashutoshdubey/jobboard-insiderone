import { readFile, writeFile } from "node:fs/promises";

// Added for saved jobs: default JSON file where saved job IDs are stored.
const SAVED_FILE = new URL("../saved.json", import.meta.url);

// Added for saved jobs: reads saved IDs from disk, returning [] if file does not exist yet.
export async function loadSavedIds(file = SAVED_FILE) {
  try {
    const text = await readFile(file, "utf8");
    const list = JSON.parse(text);
    return Array.isArray(list) ? list : [];
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

// Added for saved jobs: appends a job ID only if it is not already saved.
export async function saveJobId(jobId, file = SAVED_FILE) {
  const ids = await loadSavedIds(file);
  if (ids.includes(jobId)) return ids;
  const updated = [...ids, jobId];
  await writeFile(file, JSON.stringify(updated, null, 2));
  return updated;
}

// Added for saved jobs: removes a job ID from the saved list and updates the JSON file.
export async function deleteSavedId(jobId, file = SAVED_FILE) {
  const ids = await loadSavedIds(file);
  const updated = ids.filter((id) => id !== jobId);
  await writeFile(file, JSON.stringify(updated, null, 2));
  return updated;
}