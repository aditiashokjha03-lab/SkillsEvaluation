// ---------------- DARK MODE ----------------
function toggleDarkMode() {
  document.body.classList.toggle("dark");
  localStorage.setItem("darkMode", document.body.classList.contains("dark"));
}

// Load theme on startup
if (localStorage.getItem("darkMode") === "true") {
  document.body.classList.add("dark");
}

// ---------------- ENTRIES ----------------
document.addEventListener("DOMContentLoaded", () => {
  loadEntries();
  renderCharts();
});

function addEntry() {
  const task = document.getElementById("task").value;
  const duration = document.getElementById("duration").value;
  const notes = document.getElementById("notes").value;

  if (!task || !duration) {
    alert("Please enter a task and duration.");
    return;
  }

  const entry = {
    task,
    duration: parseInt(duration),
    notes,
    time: new Date().toLocaleTimeString()
  };

  const data = JSON.parse(localStorage.getItem("timeEntries") || "[]");
  data.push(entry);
  localStorage.setItem("timeEntries", JSON.stringify(data));

  document.getElementById("task").value = "";
  document.getElementById("duration").value = "";
  document.getElementById("notes").value = "";

  loadEntries();
  renderCharts();
}

function loadEntries() {
  const entriesDiv = document.getElementById("entries");
  entriesDiv.innerHTML = "";

  const data = JSON.parse(localStorage.getItem("timeEntries") || "[]");

  data.forEach((entry, index) => {
    const el = document.createElement("div");
    el.className = "entry";
    el.innerHTML = `
      <strong>${entry.task}</strong> (${entry.duration} min)
      <br> ${entry.notes || ""}
      <br><small>${entry.time}</small>
      <br>
      <button style="margin-top:8px; background:#873306;" onclick="deleteEntry(${index})">Delete</button>
    `;
    entriesDiv.appendChild(el);
  });
}

function deleteEntry(index) {
  const data = JSON.parse(localStorage.getItem("timeEntries") || "[]");
  data.splice(index, 1);
  localStorage.setItem("timeEntries", JSON.stringify(data));
  loadEntries();
  renderCharts();
}

// ---------------- AI SUMMARY ----------------
function analyzeDay() {
  const data = JSON.parse(localStorage.getItem("timeEntries") || "[]" );

  if (data.length === 0) {
    alert("No entries to analyze.");
    return;
  }

  let total = 0;
  let longest = "";
  let maxTime = 0;

  data.forEach(e => {
    total += e.duration;
    if (e.duration > maxTime) {
      maxTime = e.duration;
      longest = e.task;
    }
  });

  const insight = `
 AI Insight for Today

You tracked ${data.length} activities totaling ${total} minutes.

Longest task:
➡ ${longest} (${maxTime} min)

Tip:
Try scheduling shorter breaks between tasks to improve productivity.
`;

  document.getElementById("aiInsight").innerText = insight;
}

// ---------------- CHARTS ----------------
let pieChart, barChart;

function renderCharts() {
  const data = JSON.parse(localStorage.getItem("timeEntries") || "[]");

  const taskNames = {};
  data.forEach(e => {
    taskNames[e.task] = (taskNames[e.task] || 0) + e.duration;
  });

  const labels = Object.keys(taskNames);
  const durations = Object.values(taskNames);

  // Destroy old charts to avoid duplicates
  if (pieChart) pieChart.destroy();
  if (barChart) barChart.destroy();

  // PIE CHART
  const pieCtx = document.getElementById("pieChart");
  pieChart = new Chart(pieCtx, {
    type: "pie",
    data: {
      labels,
      datasets: [{
        data: durations
      }]
    }
  });

  // BAR CHART
  const barCtx = document.getElementById("barChart");
  barChart = new Chart(barCtx, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Minutes Spent",
        data: durations
      }]
    }
  });
}
