function showAlert(targetId, type, message) {
  const target = document.getElementById(targetId);
  if (!target) return;
  target.innerHTML = `<div class="alert alert-${type} mb-0">${message}</div>`;
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
      await auth.signInWithEmailAndPassword(email, password);
      showAlert("loginAlert", "success", "Login berhasil. Mengalihkan ke dashboard...");
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 900);
    } catch (error) {
      showAlert("loginAlert", "danger", error.message);
    }
  });
}

const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;

    try {
      const result = await auth.createUserWithEmailAndPassword(email, password);
      const user = result.user;

      await db.ref("users/" + user.uid).set({
        uid: user.uid,
        fullName: name,
        email: email,
        createdAt: new Date().toISOString()
      });

      showAlert("registerAlert", "success", "Registrasi berhasil. Mengalihkan ke halaman login...");
      setTimeout(() => {
        window.location.href = "login.html";
      }, 1000);
    } catch (error) {
      showAlert("registerAlert", "danger", error.message);
    }
  });
}

const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", async function () {
    await auth.signOut();
    window.location.href = "login.html";
  });
}

if (window.location.pathname.includes("dashboard.html")) {
  auth.onAuthStateChanged(async (user) => {
    if (!user) {
      window.location.href = "login.html";
      return;
    }

    const welcomeUser = document.getElementById("welcomeUser");
    try {
      const snapshot = await db.ref("users/" + user.uid).once("value");
      const userData = snapshot.val();
      welcomeUser.textContent = "Halo, " + (userData?.fullName || user.email);
    } catch (e) {
      welcomeUser.textContent = "Halo, " + user.email;
    }
  });
}
