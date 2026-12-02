// A small job board: a JSON API and one page. Run with `npm start`.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { loadJobs, searchJobs } from "./lib/jobs.js";
// Added for saved jobs: import job lookup and saved-ID storage helpers.
import { findJob } from "./lib/jobs.js";
import { deleteSavedId, loadSavedIds, saveJobId } from "./lib/saved.js";

const PORT = Number(process.env.PORT ?? 3000);

function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

// Added for saved jobs: reads raw request body chunks for POST payloads.
async function getRequestBody(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
  }
  return body;
}

// Added for saved jobs: maps saved IDs back to full job objects and drops missing ones.
function getSavedJobsList(jobs, ids) {
  return ids.map((id) => findJob(jobs, id)).filter(Boolean);
}

export function createApp(savedFile) {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (req.method === "GET" && url.pathname === "/api/jobs") {
        const jobs = await loadJobs();
        return sendJson(res, 200, searchJobs(jobs, url.searchParams.get("q")));
      }
      // Added for saved jobs: returns all currently saved jobs.
      if (req.method === "GET" && url.pathname === "/api/saved") {
        const jobs = await loadJobs();
        const ids = await loadSavedIds(savedFile);
        return sendJson(res, 200, getSavedJobsList(jobs, ids));
      }
      // Added for saved jobs: validates jobId, saves without duplicates, and returns saved jobs.
      if (req.method === "POST" && url.pathname === "/api/saved") {
        const raw = await getRequestBody(req);
        let data;
        try {
          data = raw ? JSON.parse(raw) : {};
        } catch {
          return sendJson(res, 400, { error: "Invalid JSON" });
        }
        const jobId = typeof data.jobId === "string" ? data.jobId.trim() : "";
        if (!jobId) {
          return sendJson(res, 400, { error: "jobId is required" });
        }
        const jobs = await loadJobs();
        if (!findJob(jobs, jobId)) {
          return sendJson(res, 404, { error: "Job not found" });
        }
        const ids = await saveJobId(jobId, savedFile);
        return sendJson(res, 200, getSavedJobsList(jobs, ids));
      }
      // Added for saved jobs: validates jobId, deletes it from saved list, and returns updated list.
      if (req.method === "DELETE" && url.pathname.startsWith("/api/saved/")) {
        const jobId = decodeURIComponent(url.pathname.slice("/api/saved/".length)).trim();
        if (!jobId) {
          return sendJson(res, 400, { error: "jobId is required" });
        }
        const jobs = await loadJobs();
        if (!findJob(jobs, jobId)) {
          return sendJson(res, 404, { error: "Job not found" });
        }
        const ids = await deleteSavedId(jobId, savedFile);
        return sendJson(res, 200, getSavedJobsList(jobs, ids));
      }
      if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/app.js")) {
        const file = url.pathname === "/" ? "index.html" : "app.js";
        const type = file.endsWith(".html") ? "text/html" : "text/javascript";
        const body = await readFile(new URL(`./public/${file}`, import.meta.url));
        res.writeHead(200, { "content-type": `${type}; charset=utf-8` });
        return res.end(body);
      }
      sendJson(res, 404, { error: "Not found" });
    } catch (err) {
      console.error(err);
      sendJson(res, 500, { error: "Something went wrong" });
    }
  });
}

// Started directly (npm start), not imported by a test.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createApp().listen(PORT, () => console.log(`Job board on http://localhost:${PORT}`));
}
