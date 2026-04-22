const API_BASE = "http://localhost:5000/api";

const $ = (selector) => document.querySelector(selector);
const params = new URLSearchParams(window.location.search);

function token() {
  return localStorage.getItem("token");
}

function setSession(data) {
  localStorage.setItem("token", data.token);
  if (data.user) localStorage.setItem("user", JSON.stringify(data.user));
}

function authHeaders() {
  const currentToken = token();
  return currentToken ? { Authorization: `Bearer ${currentToken}` } : {};
}

async function api(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(options.headers || {})
    }
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const error = new Error(data?.message || data?.msg || "Request failed");
    error.data = data;
    throw error;
  }
  return data;
}

function requireAuth() {
  if (!token()) {
    window.location.href = "/login.html";
    return false;
  }
  return true;
}

function bindLogout() {
  const logout = $("#logout");
  if (!logout) return;
  logout.addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login.html";
  });
}

function setMessage(text, isError = false) {
  const el = $("#message");
  if (!el) return;
  el.textContent = text || "";
  el.style.color = isError ? "#ff8a80" : "#f7cf77";
}

async function initAuthPage() {
  const loginForm = $("#login-form");
  const registerForm = $("#register-form");

  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      setMessage("Logging in...");
      try {
        const data = await api("/auth/login", {
          method: "POST",
          body: JSON.stringify({
            email: $("#email").value,
            password: $("#password").value
          })
        });
        setSession(data);
        window.location.href = "/dashboard.html";
      } catch (err) {
        setMessage(err.message, true);
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      setMessage("Creating account...");
      try {
        const data = await api("/auth/register", {
          method: "POST",
          body: JSON.stringify({
            username: $("#username").value,
            email: $("#email").value,
            password: $("#password").value
          })
        });
        setSession(data);
        window.location.href = "/dashboard.html";
      } catch (err) {
        const validation = err.data?.errors?.[0]?.msg;
        setMessage(validation || err.message, true);
      }
    });
  }
}

function problemLink(problem) {
  return `/problem.html?id=${encodeURIComponent(problem._id)}`;
}

function renderProblems(problems, target) {
  target.innerHTML = problems.map((problem) => `
    <a class="problem-card panel" href="${problemLink(problem)}">
      <strong>${escapeHtml(problem.title)}</strong>
      <span class="muted">${escapeHtml(problem.description || "").slice(0, 150)}</span>
      <span class="badge-row">
        <span class="badge">${escapeHtml(problem.difficulty)}</span>
        ${(problem.tags || []).map((tag) => `<span class="badge">${escapeHtml(tag)}</span>`).join("")}
      </span>
    </a>
  `).join("");
}

async function initDashboard() {
  if (!$("#dashboard-page") || !requireAuth()) return;
  bindLogout();

  try {
    const [profile, problems] = await Promise.all([
      api("/users/profile"),
      api("/problems")
    ]);

    $("#welcome").textContent = `Welcome back, ${profile.username}`;
    $("#solved").textContent = profile.totalSolved ?? 0;
    $("#credits").textContent = profile.credits ?? 0;
    $("#streak").textContent = profile.streak ?? 0;
    renderProblems(problems, $("#problem-list"));
  } catch (err) {
    setMessage(err.message, true);
  }
}

function starterFor(problem, language) {
  return problem?.starterCode?.[language] || "";
}

async function initProblemPage() {
  if (!$("#problem-page") || !requireAuth()) return;
  bindLogout();

  const id = params.get("id");
  if (!id) {
    setMessage("Missing problem id.", true);
    return;
  }

  let problem;
  try {
    problem = await api(`/problems/${id}`);
    $("#title").textContent = problem.title;
    $("#difficulty").textContent = problem.difficulty;
    $("#description").textContent = problem.description;
    $("#sample-input").textContent = problem.sampleTestCases?.[0]?.input || "";
    $("#sample-output").textContent = problem.sampleTestCases?.[0]?.expectedOutput || "";
    $("#code").value = starterFor(problem, $("#language").value);
  } catch (err) {
    setMessage(err.message, true);
    return;
  }

  $("#language").addEventListener("change", () => {
    $("#code").value = starterFor(problem, $("#language").value);
  });

  $("#run").addEventListener("click", async () => {
    await judgeAction("/run", problem, false);
  });

  $("#submit").addEventListener("click", async () => {
    await judgeAction("/submissions", problem, true);
  });
}

async function judgeAction(endpoint, problem, submit) {
  const runBtn = $("#run");
  const submitBtn = $("#submit");
  const output = $("#results");
  runBtn.disabled = true;
  submitBtn.disabled = true;
  output.innerHTML = `<div class="case-box">Judging...</div>`;

  try {
    const data = await api(endpoint, {
      method: "POST",
      body: JSON.stringify({
        problemId: problem._id,
        language: $("#language").value,
        code: $("#code").value,
        includeHidden: false,
        timeSpent: 0
      })
    });

    output.innerHTML = submit ? renderSubmission(data) : renderRun(data);
  } catch (err) {
    output.innerHTML = `<div class="result-card fail"><strong>Error</strong><pre>${escapeHtml(err.message)}</pre></div>`;
  } finally {
    runBtn.disabled = false;
    submitBtn.disabled = false;
  }
}

function renderRun(data) {
  return `
    <div class="case-box">
      <strong>${data.passed}/${data.total} sample test case(s) passed</strong>
      <p class="muted">${data.allPassed ? "All samples passed." : "Review failing cases below."}</p>
    </div>
    ${(data.results || []).map((result) => `
      <div class="result-card ${result.status === "Passed" ? "pass" : "fail"}">
        <strong>Case ${result.testCaseIndex}: ${escapeHtml(result.status)}</strong>
        ${result.status === "Passed" ? "" : `
          <pre>Input: ${escapeHtml(result.input)}
Expected: ${escapeHtml(result.expected)}
Got: ${escapeHtml(result.got)}</pre>
        `}
      </div>
    `).join("")}
  `;
}

function renderSubmission(data) {
  return `
    <div class="result-card ${data.verdict === "Accepted" ? "pass" : "fail"}">
      <strong>Verdict: ${escapeHtml(data.verdict)}</strong>
      <p>Passed ${data.passed}/${data.total} test case(s)</p>
      ${data.failedCase ? `
        <pre>Input: ${escapeHtml(data.failedCase.input)}
Expected: ${escapeHtml(data.failedCase.expected)}
Got: ${escapeHtml(data.failedCase.got)}</pre>
      ` : ""}
    </div>
  `;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

initAuthPage();
initDashboard();
initProblemPage();
