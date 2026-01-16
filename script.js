const STORAGE_KEY = "ipt_demo_v1";
let currentUser = null;

window.db = {
  accounts: [],
  departments: [],
  requests: []
};

/* ---------------- STORAGE ---------------- */

function loadFromStorage() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    window.db = JSON.parse(raw);
  } else {
    window.db.accounts.push({
      firstName: "Admin",
      lastName: "User",
      email: "admin@example.com",
      password: "Password123!",
      role: "admin",
      verified: true
    });

    window.db.departments = [
      { id: 1, name: "Engineering" },
      { id: 2, name: "HR" }
    ];

    saveToStorage();
  }
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(window.db));
}

/* ---------------- ROUTING ---------------- */

function navigateTo(hash) {
  window.location.hash = hash;
}

function handleRouting() {
  const hash = window.location.hash || "#/";
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));

  const route = hash.replace("#/", "");
  const page = document.getElementById(`${route || "home"}-page`);

  if (!page) return navigateTo("#/");

  if (!currentUser && ["profile", "requests", "employees", "accounts", "departments"].includes(route)) {
    return navigateTo("#/login");
  }

  if (["employees", "accounts", "departments"].includes(route) && currentUser.role !== "admin") {
    return navigateTo("#/");
  }

  page.classList.add("active");

  if (route === "profile") renderProfile();
  if (route === "departments") renderDepartments();
  if (route === "requests") renderRequests();
}

window.addEventListener("hashchange", handleRouting);

/* ---------------- AUTH ---------------- */

function setAuthState(isAuth, user = null) {
  document.body.classList.toggle("authenticated", isAuth);
  document.body.classList.toggle("not-authenticated", !isAuth);
  document.body.classList.toggle("is-admin", user?.role === "admin");

  currentUser = user;
  document.getElementById("nav-username").textContent = user ? user.firstName : "";
}

/* ---------------- REGISTRATION ---------------- */

document.getElementById("registerForm").addEventListener("submit", e => {
  e.preventDefault();

  const email = regEmail.value;
  if (window.db.accounts.some(a => a.email === email)) {
    alert("Email already exists");
    return;
  }

  window.db.accounts.push({
    firstName: regFirst.value,
    lastName: regLast.value,
    email,
    password: regPassword.value,
    role: "user",
    verified: false
  });

  localStorage.setItem("unverified_email", email);
  saveToStorage();
  navigateTo("#/verify-email");
});

/* ---------------- VERIFY ---------------- */

document.getElementById("verifyBtn").addEventListener("click", () => {
  const email = localStorage.getItem("unverified_email");
  const acc = window.db.accounts.find(a => a.email === email);
  acc.verified = true;
  saveToStorage();
  navigateTo("#/login");
});

/* ---------------- LOGIN ---------------- */

document.getElementById("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  const user = window.db.accounts.find(
    a =>
      a.email === loginEmail.value &&
      a.password === loginPassword.value &&
      a.verified
  );

  if (!user) {
    loginError.textContent = "Invalid credentials or unverified email";
    return;
  }

  localStorage.setItem("auth_token", user.email);
  setAuthState(true, user);
  navigateTo("#/profile");
});

/* ---------------- LOGOUT ---------------- */

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("auth_token");
  setAuthState(false);
  navigateTo("#/");
});

/* ---------------- RENDERS ---------------- */

function renderProfile() {
  profileContent.innerHTML = `
    <p><strong>Name:</strong> ${currentUser.firstName} ${currentUser.lastName}</p>
    <p><strong>Email:</strong> ${currentUser.email}</p>
    <p><strong>Role:</strong> ${currentUser.role}</p>
  `;
}

function renderDepartments() {
  departmentsList.innerHTML = "";
  window.db.departments.forEach(d => {
    const li = document.createElement("li");
    li.textContent = d.name;
    departmentsList.appendChild(li);
  });
}

function renderRequests() {
  requestsTable.innerHTML = "";
  window.db.requests
    .filter(r => r.employeeEmail === currentUser.email)
    .forEach(r => {
      requestsTable.innerHTML += `
        <tr>
          <td>${r.type}</td>
          <td><span class="badge bg-warning">${r.status}</span></td>
          <td>${r.date}</td>
        </tr>`;
    });
}

/* ---------------- INIT ---------------- */

loadFromStorage();

const token = localStorage.getItem("auth_token");
if (token) {
  const user = window.db.accounts.find(a => a.email === token);
  if (user) setAuthState(true, user);
}

handleRouting();
