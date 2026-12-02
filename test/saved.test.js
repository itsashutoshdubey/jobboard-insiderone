import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { mkdtemp, rm } from "node:fs/promises";
import { createApp } from "../server.js";

// Added for saved jobs: tests saving, deduplicating, listing, and removing jobs.
test("can save, deduplicate, list, and remove a job", async () => {
  const dir = await mkdtemp(join(tmpdir(), "jobs-test-"));
  const savedFile = join(dir, "saved.json");
  const server = createApp(savedFile);
  await new Promise((resolve) => server.listen(0, resolve));
  const url = `http://127.0.0.1:${server.address().port}`;

  try {
    let res = await fetch(`${url}/api/saved`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), []);

    res = await fetch(`${url}/api/saved`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobId: "j1" }),
    });
    assert.equal(res.status, 200);
    assert.equal((await res.json()).length, 1);

    // Saving same job twice keeps one copy
    res = await fetch(`${url}/api/saved`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobId: "j1" }),
    });
    assert.equal(res.status, 200);
    assert.equal((await res.json()).length, 1);

    // Persisted on next read
    res = await fetch(`${url}/api/saved`);
    const saved = await res.json();
    assert.equal(saved.length, 1);
    assert.equal(saved[0].id, "j1");

    // Remove job
    res = await fetch(`${url}/api/saved/j1`, { method: "DELETE" });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), []);
  } finally {
    server.close();
    await rm(dir, { recursive: true, force: true });
  }
});

// Added for saved jobs: tests unknown job ID error handling without crashing the server.
test("unknown job id returns an error response instead of crashing", async () => {
  const dir = await mkdtemp(join(tmpdir(), "jobs-test-"));
  const savedFile = join(dir, "saved.json");
  const server = createApp(savedFile);
  await new Promise((resolve) => server.listen(0, resolve));
  const url = `http://127.0.0.1:${server.address().port}`;

  try {
    const postRes = await fetch(`${url}/api/saved`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobId: "missing-id" }),
    });
    assert.equal(postRes.status, 404);
    const errBody = await postRes.json();
    assert.ok(errBody.error);

    const delRes = await fetch(`${url}/api/saved/missing-id`, { method: "DELETE" });
    assert.equal(delRes.status, 404);

    // Server still works after error
    const jobsRes = await fetch(`${url}/api/jobs`);
    assert.equal(jobsRes.status, 200);
  } finally {
    server.close();
    await rm(dir, { recursive: true, force: true });
  }
});