/* =========================
   Utilities
========================= */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function parseYearMonth(value) {
  if (!value) return null;
  const [y, m] = value.split("-");
  return new Date(Number(y), m ? Number(m) - 1 : 11, 1);
}

// function formatMonth(value) {
//   if (!value) return "";
//   const d = parseYearMonth(value);
//   return value.length > 4
//     ? d.toLocaleDateString(undefined, { month: "short", year: "numeric" })
//     : value;
// }

function formatMonth(value) {
  if (!value || typeof value !== "string") return "";

  try {
    const d = parseYearMonth(value);

    if (!(d instanceof Date) || isNaN(d)) {
      return value; // fallback to original string
    }

    return value.length > 4
      ? d.toLocaleDateString(undefined, { month: "short", year: "numeric" })
      : value;
  } catch {
    return value; // absolute fallback
  }
}


function isExpired(expiry) {
  if (!expiry) return false;
  return parseYearMonth(expiry) < new Date();
}

function hideIfEmpty(section, data) {
  if (!data || (Array.isArray(data) && data.length === 0)) {
    section.style.display = "none";
    return true;
  }
  return false;
}

/* =========================
   Renderers
========================= */
function renderHeader(data) {
  const root = document.getElementById("site-header");
  const wrap = el("div", "header-inner");

  const left = el("div");
  left.appendChild(el("div", "header-name", data.name));
  left.appendChild(el("div", "header-meta", `${data.role} · ${data.location}`));

  const links = el("div", "header-links");
  data.links.forEach(l => {
    const a = el("a", null, l.label);
    a.href = l.url;
    a.target = "_blank";
    a.rel = "noopener";
    links.appendChild(a);
  });
  left.appendChild(links);

  const actions = el("div", "header-actions");
  const themeBtn = el("button", null, "Toggle Theme");
  const printBtn = el("button", null, "Download as PDF");
  themeBtn.classList.add("btn-secondary");
  printBtn.classList.add("btn-primary");


  themeBtn.onclick = toggleTheme;
  printBtn.onclick = () => window.print();

  actions.append(themeBtn, printBtn);
  wrap.append(left, actions);
  root.appendChild(wrap);
}

function renderSummary(text) {
  const s = document.getElementById("summary");
  if (hideIfEmpty(s, text)) return;
  s.append(el("h2", null, "Summary"), el("p", null, text));
}

function renderSkills(groups) {
  const s = document.getElementById("skills");
  if (hideIfEmpty(s, groups)) return;

  s.appendChild(el("h2", null, "Skills"));
  const grid = el("div", "skills-grid");

  groups.forEach(g => {
    const box = el("div", "skill-group");
    box.appendChild(el("h3", null, g.category));
    const ul = el("ul");
    g.items.forEach(i => ul.appendChild(el("li", null, i)));
    box.appendChild(ul);
    grid.appendChild(box);
  });

  s.appendChild(grid);
}

function renderExperience(items) {
  const s = document.getElementById("experience");
  if (hideIfEmpty(s, items)) return;

  s.appendChild(el("h2", null, "Experience"));

  items
    .sort((a, b) => parseYearMonth(b.start) - parseYearMonth(a.start))
    .forEach(job => {
      const art = el("article", "job");
      art.appendChild(el("h3", null, job.title));
      art.appendChild(
        el(
          "div",
          "job-header",
          `${job.type} · ${job.location || ""} · ${formatMonth(job.start)} – ${formatMonth(job.end) || "Present"}`
        )
      );
      const ul = el("ul");
      job.highlights.forEach(h => ul.appendChild(el("li", null, h)));
      art.appendChild(ul);
      s.appendChild(art);
    });
}

function renderProjects(items) {
  const s = document.getElementById("projects");
  if (hideIfEmpty(s, items)) return;
  s.append(el("h2", null, "Projects"));
  const ul = el("ul");
  items.forEach(p => ul.appendChild(el("li", null, p)));
  s.appendChild(ul);
}

function renderCertificates(items) {
  const s = document.getElementById("certificates");
  if (hideIfEmpty(s, items)) return;

  s.appendChild(el("h2", null, "Certificates"));
  const list = el("div", "cert-list");

  items
    .sort((a, b) => parseYearMonth(b.issue_date) - parseYearMonth(a.issue_date))
    .forEach(c => {
      const art = el("article", "cert");

      const title = el("h3", "cert-title");
      if (c.verification_url) {
        const a = el("a", null, c.title);
        a.href = c.verification_url;
        a.target = "_blank";
        a.rel = "noopener";
        title.appendChild(a);
      } else {
        title.textContent = c.title;
      }

      const meta = el(
        "div",
        "cert-meta",
        `${c.provider} · Issued `
      );
      const time = el("time", null, formatMonth(c.issue_date));
      meta.appendChild(time);

      if (isExpired(c.expiry_date)) {
        meta.appendChild(el("span", "badge", "Expired"));
      }

      art.append(title, meta);

      if (c.credential_id) {
        art.appendChild(el("div", null, `Credential ID: ${c.credential_id}`));
      }

      if (c.skills?.length) {
        const tags = el("div", "tags");
        c.skills.forEach(s => tags.appendChild(el("span", "tag", s)));
        art.appendChild(tags);
      }

      list.appendChild(art);
    });

  s.appendChild(list);
}

function renderOpenSource(items) {
  const s = document.getElementById("open-source");
  if (hideIfEmpty(s, items)) return;

  s.appendChild(el("h2", null, "Open Source"));
  items.forEach(o => {
    const p = el("p");
    const a = el("a", null, o.name);
    a.href = o.url;
    a.target = "_blank";
    a.rel = "noopener";
    p.append(a, ` — ${o.desc}`);
    s.appendChild(p);
  });
}

function renderEducation(data) {
  const s = document.getElementById("education");
  if (hideIfEmpty(s, data)) return;

  s.appendChild(el("h2", null, "Education"));

  // Backward compatibility: string-based education
  if (typeof data === "string") {
    s.appendChild(el("p", null, data));
    return;
  }

  // Structured education entries
  data.forEach(ed => {
    const art = el("article", "education");

    art.appendChild(el("h3", null, ed.degree));
    art.appendChild(
      el(
        "div",
        "job-header",
        `${ed.institution} · ${ed.location || ""} · ${formatMonth(ed.start)} – ${formatMonth(ed.end)}`
      )
    );

    if (ed.details?.length) {
      const ul = el("ul");
      ed.details.forEach(d => ul.appendChild(el("li", null, d)));
      art.appendChild(ul);
    }

    s.appendChild(art);
  });
}


function renderLanguages(list) {
  const s = document.getElementById("languages");
  if (hideIfEmpty(s, list)) return;
  s.append(el("h2", null, "Languages"));
  const ul = el("ul");
  list.forEach(l => ul.appendChild(el("li", null, l)));
  s.appendChild(ul);
}

/* =========================
   Theme
========================= */
function toggleTheme() {
  const html = document.documentElement;
  const next = html.dataset.theme === "dark" ? "light" : "dark";
  html.dataset.theme = next;
  localStorage.setItem("theme", next);
}

/* =========================
   Boot
========================= */
fetch("./resume.json")
  .then(r => r.json())
  .then(d => {
    document.querySelector("meta[name=description]").content = d.summary || "";
    renderHeader(d.header);
    renderSummary(d.summary);
    renderSkills(d.skills);
    renderExperience(d.experience);
    renderEducation(d.education);
    // renderProjects(d.projects);
    renderCertificates(d.certificates);
    // renderOpenSource(d.open_source);
    renderLanguages(d.languages);
  });

const savedTheme = localStorage.getItem("theme");
if (savedTheme) document.documentElement.dataset.theme = savedTheme;
