const list = document.getElementById("jobs");
const search = document.getElementById("search");
// Added for saved jobs: DOM references and set of currently saved job IDs.
const savedList = document.getElementById("saved");
const emptySaved = document.getElementById("empty-saved");
let savedIds = new Set();

// Added for saved jobs: formats a job object into the standard display string.
function jobText(job) {
  return `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;
}

// Added for saved jobs: renders the saved jobs list and wires up Remove buttons.
function renderSaved(jobs) {
  savedList.innerHTML = "";
  savedIds = new Set(jobs.map((job) => job.id));
  emptySaved.style.display = jobs.length === 0 ? "block" : "none";

  for (const job of jobs) {
    const li = document.createElement("li");
    const row = document.createElement("div");
    row.className = "item-row";

    const text = document.createElement("span");
    text.textContent = jobText(job);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", async () => {
      const res = await fetch(`/api/saved/${encodeURIComponent(job.id)}`, { method: "DELETE" });
      if (res.ok) {
        renderSaved(await res.json());
        show(search.value);
      }
    });

    row.append(text, removeBtn);
    li.append(row);
    savedList.append(li);
  }
}

// Added for saved jobs: fetches persisted saved jobs from the server on page load.
async function fetchSaved() {
  const res = await fetch("/api/saved");
  if (res.ok) {
    renderSaved(await res.json());
  }
}

async function show(query = "") {
  const res = await fetch(`/api/jobs?q=${encodeURIComponent(query)}`);
  const jobs = await res.json();
  list.innerHTML = "";
  for (const job of jobs) {
    const li = document.createElement("li");
    // Added for saved jobs: adds a Save button beside each job item.
    const row = document.createElement("div");
    row.className = "item-row";

    const text = document.createElement("span");
    text.textContent = jobText(job);

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    const alreadySaved = savedIds.has(job.id);
    saveBtn.textContent = alreadySaved ? "Saved" : "Save";
    saveBtn.disabled = alreadySaved;
    saveBtn.addEventListener("click", async () => {
      const res = await fetch("/api/saved", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jobId: job.id }),
      });
      if (res.ok) {
        renderSaved(await res.json());
        show(search.value);
      }
    });

    row.append(text, saveBtn);
    li.append(row);
    //li.textContent = `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;
    list.append(li);
  }
}

search.addEventListener("input", () => show(search.value));
// Added for saved jobs: load saved jobs when the page opens.
fetchSaved();
show();
