# Job board starter

A small job board for an insiderOne work sample. It is made up: the jobs and
companies are not real.

## Run it

You need Node 20 or newer. There are no packages to install.

```
npm start      # then open http://localhost:3000
npm test       # runs the tests in test/
```

## What is here

- `server.js`: the web server. `GET /api/jobs?q=` lists jobs, `GET /` serves the page.
- `lib/jobs.js`: reading and searching the jobs. Pure functions.
- `jobs.json`: the jobs.
- `public/`: the page and its script.
- `test/`: tests, using Node's built-in test runner.

## Your task

See the work sample brief on insiderOne: add saved jobs (save, list, remove),
with tests, and add a short section to this README about what you built.



//  MY Additions
## Saved jobs

## What I built
- Added `lib/saved.js` to store saved job IDs in a JSON file and avoid duplicates.
- Added `GET /api/saved`, `POST /api/saved`, and `DELETE /api/saved/:jobId` in `server.js` with status checks and error messages for missing or unknown job IDs.
- Added Save and Remove buttons and a Saved jobs list on the page (`public/index.html` and `public/app.js`) so saved jobs stay after a reload.
- Added tests in `test/saved.test.js` using Node's test runner.

## How to run it and the tests
- Run `npm start` and open `http://localhost:3000`.
- Run `npm test` to run the test suite.

## One decision and why
I saved only job IDs in the JSON file instead of copying full job objects. That keeps deduplication simple and ensures job details stay in sync with `jobs.json`.

## What I would do next
- Handle concurrent file writes more safely if multiple requests happen at once.
- Show a small message on the page if a save or remove request fails.
