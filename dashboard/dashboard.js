const API_BASE = "http://localhost:8080"; // change if you deploy

// greeting
const username = localStorage.getItem('username') || "User";
document.getElementById('greeting').textContent = `Hi, ${username}`;

async function loadScores() {
  const tbody = document.getElementById('scoreTable');
  tbody.innerHTML = `<tr><td colspan="3">Loading…</td></tr>`;
  try {
    const res = await fetch(`${API_BASE}/api/scores?limit=50&order=desc`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    tbody.innerHTML = "";
    if (!data.items || data.items.length === 0) {
      tbody.innerHTML = `<tr><td colspan="3">No scores yet.</td></tr>`;
      return;
    }

    for (const row of data.items) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${row.name}</td>
        <td>${row.time}</td>
        <td>${row.score}</td>
      `;
      tbody.appendChild(tr);
    }
  } catch (err) {
    console.error(err);
    tbody.innerHTML = `<tr><td colspan="3">Error loading scores.</td></tr>`;
  }
}

loadScores();
// Optional: refresh every 10s
// setInterval(loadScores, 10000);
