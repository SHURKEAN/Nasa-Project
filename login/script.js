const input = document.getElementById('nameInput');
const msg   = document.getElementById('message');
const btn   = document.getElementById('goBtn');

function registerName() {
  const name = (input.value || "").trim();
  if (!name) {
    msg.textContent = "Please enter your name first.";
    return;
  }
  localStorage.setItem('username', name);
  window.location.href = "../dashboard/dashboard.html";
}

btn.addEventListener('click', registerName);
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') registerName();
});
