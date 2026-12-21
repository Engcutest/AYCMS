const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
let currentIdentifier = "";

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  loginMessage.textContent = "";
  const identifier = document.getElementById("identifier").value.trim();
  const password = document.getElementById("password").value;
  try {
    const response = await fetch("/api/auth/login", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({identifier,password}),
    });
    if (!response.ok) throw new Error((await response.json()).detail || "Login failed.");
    const result = await response.json();
    currentIdentifier = result.identifier;
    if (result.status === "password_change_required") {
      const replacement = prompt("This one-time password is now consumed. Enter a new password (at least 12 characters):");
      if (!replacement) return;
      const change = await fetch("/api/auth/password/change", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({identifier:currentIdentifier,newPassword:replacement}),
      });
      if (!change.ok) throw new Error((await change.json()).detail || "Could not change password.");
      document.getElementById("password").value = replacement;
      showDashboard();
    } else {
      showDashboard();
    }
  } catch (error) {
    loginMessage.textContent = error.message;
  }
});

function showDashboard() {
  document.getElementById("loginCard").hidden = true;
  document.getElementById("dashboard").hidden = false;
  document.getElementById("dashName").textContent = currentIdentifier;
}

document.getElementById("logout").addEventListener("click", () => {
  document.getElementById("dashboard").hidden = true;
  document.getElementById("loginCard").hidden = false;
  loginForm.reset();
});
