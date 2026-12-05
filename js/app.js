/* ==========================================================================
   Jack Tran Portfolio — Interactive UI Controller
   Handles i18n (EN/VI), Theme toggle, Interactive AI Graph, Project Filter,
   Case Study Modal, Scroll Reveal & Clipboard Toast
   ========================================================================== */

(function () {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const state = {
    lang: localStorage.getItem("jt_lang") || "en",
    theme: localStorage.getItem("jt_theme") || "dark",
    category: "all",
    galleryCategory: "all",
    activeNodeId: "orchestrator",
    activeWorkflowId: "crm",
    workflowPaused: false,
    openProjectId: null,
    lightboxIndex: -1,
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function getNested(obj, pathStr) {
    return pathStr.split(".").reduce((acc, k) => (acc ? acc[k] : undefined), obj);
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("jt_theme", theme);
    const btn = $("#themeToggle");
    if (btn) btn.textContent = theme === "dark" ? "☀" : "☾";
  }

  function applyI18nText() {
    const dict = DATA.i18n[state.lang];
    document.documentElement.lang = state.lang;
    $$("[data-i18n]").forEach((el) => {
      const val = getNested(dict, el.getAttribute("data-i18n"));
      if (typeof val === "string") el.textContent = val;
    });
    const langBtn = $("#langToggle");
    if (langBtn) langBtn.textContent = state.lang === "en" ? "VI" : "EN";
  }

  function renderHeroMetrics() {
    const metrics = DATA.i18n[state.lang].hero.metrics;
    const container = $("#heroMetrics");
    if (!container) return;
    container.innerHTML = metrics
      .map(
        (m) => `
      <div class="metric-item">
        <span class="metric-value">${m.value}</span>
        <span class="metric-label">${m.label}</span>
      </div>`
      )
      .join("");
  }

  function renderAiInspector() {
    const titleEl = $("#inspectorTitle");
    if (!titleEl) return;
    const node = DATA.aiNodes.find((n) => n.id === state.activeNodeId) || DATA.aiNodes[1];
    const copy = node[state.lang];
    titleEl.textContent = copy.title;
    $("#inspectorDesc").textContent = copy.desc;
    $("#inspectorMetrics").textContent = copy.metrics;

    $$(".ai-node").forEach((g) => {
      g.classList.toggle("active", g.getAttribute("data-node-id") === node.id);
    });
  }

  function renderHeroWorkflows() {
    const workflows = DATA.enterpriseWorkflows || [];
    const tabsEl = $("#autoWorkflowTabs");
    const stepsEl = $("#autoWorkflowSteps");
    const descEl = $("#autoWorkflowDesc");
    const metaEl = $("#autoWorkflowMeta");
    if (!tabsEl || !stepsEl || !descEl || !metaEl || !workflows.length) return;

    const current = workflows.find((w) => w.id === state.activeWorkflowId) || workflows[0];
    const copy = current[state.lang] || current.en;

    tabsEl.innerHTML = workflows
      .map((w) => {
        const wCopy = w[state.lang] || w.en;
        const isActive = w.id === current.id;
        return `<button type="button" class="auto-tab-btn ${isActive ? "active" : ""}" data-workflow-id="${w.id}" role="tab" aria-selected="${isActive}">${wCopy.tab}</button>`;
      })
      .join("");

    $$(".auto-tab-btn", tabsEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeWorkflowId = btn.getAttribute("data-workflow-id");
        state.workflowPaused = true;
        renderHeroWorkflows();
      });
    });

    stepsEl.innerHTML = copy.steps
      .map(
        (step, idx) =>
          `<span class="auto-step-pill ${idx === 1 || idx === 2 ? "is-agent" : ""}">${step}</span>` +
          (idx < copy.steps.length - 1 ? `<span class="auto-step-arrow" aria-hidden="true">→</span>` : "")
      )
      .join("");

    descEl.textContent = copy.desc;
    metaEl.textContent = copy.meta;
  }

  function renderAiPillars() {
    const pillars = DATA.i18n[state.lang].aiSection.pillars;
    const grid = $("#aiPillarsGrid");
    if (!grid) return;
    grid.innerHTML = pillars
      .map(
        (p) => `
      <article class="pillar-card reveal visible">
        <span class="pillar-tag">${p.tag}</span>
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
        <div class="tech-pills">
          ${p.tools.map((t) => `<span class="pill pill-accent">${t}</span>`).join("")}
        </div>
      </article>`
      )
      .join("");
  }

  function renderServices() {
    const items = DATA.i18n[state.lang].servicesSection.items;
    const grid = $("#servicesGrid");
    if (!grid) return;
    grid.innerHTML = items
      .map(
        (s) => `
      <article class="service-card reveal visible">
        <span class="service-num">${s.num}</span>
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
        <ul class="check-list">
          ${s.deliverables.map((d) => `<li>${d}</li>`).join("")}
        </ul>
      </article>`
      )
      .join("");
  }

  function renderProjectFilters() {
    const filters = DATA.i18n[state.lang].projectsSection.filters;
    const bar = $("#projectFilters");
    if (!bar) return;

    const counts = {
      all: DATA.projects.length,
      ai: DATA.projects.filter((p) => p.category === "ai").length,
      enterprise: DATA.projects.filter((p) => p.category === "enterprise").length,
      mobile: DATA.projects.filter((p) => p.category === "mobile").length,
      games: DATA.projects.filter((p) => p.category === "games").length,
    };

    bar.innerHTML = Object.entries(filters)
      .map(
        ([key, label]) => `
      <button
        type="button"
        class="filter-btn ${state.category === key ? "active" : ""}"
        data-category="${key}"
        role="tab"
        aria-selected="${state.category === key}"
      >${label} (${counts[key] ?? 0})</button>`
      )
      .join("");

    $$(".filter-btn", bar).forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.getAttribute("data-category");
        renderProjectFilters();
        renderProjects();
      });
    });
  }

  function renderProjects() {
    const grid = $("#projectsGrid");
    if (!grid) return;
    const viewDetails = DATA.i18n[state.lang].projectsSection.viewDetails;
    const list =
      state.category === "all"
        ? DATA.projects
        : DATA.projects.filter((p) => p.category === state.category);

    grid.innerHTML = list
      .map((p) => {
        const isAi = p.category === "ai";
        const visibleTech = p.tech.slice(0, 6);
        const extraCount = p.tech.length - visibleTech.length;
        return `
        <article class="project-card ${isAi ? "ai-highlight" : ""}" data-project-id="${p.id}" tabindex="0" role="button">
          <div>
            <div class="project-top">
              <span class="project-badge">${p.badge[state.lang]}</span>
              <span class="project-period">${p.period}</span>
            </div>
            <h3 class="project-title">${p.title[state.lang]}</h3>
            <div class="project-org">${p.org}</div>
            <p class="project-summary">${p.summary[state.lang]}</p>
          </div>
          <div>
            <div class="tech-pills" style="margin-bottom: 14px;">
              ${visibleTech
                .map((t) => `<span class="pill ${isAi ? "pill-accent" : ""}">${t}</span>`)
                .join("")}
              ${extraCount > 0 ? `<span class="pill">+${extraCount}</span>` : ""}
            </div>
            <div class="project-footer">
              <span>${viewDetails}</span>
              <span aria-hidden="true">→</span>
            </div>
          </div>
        </article>`;
      })
      .join("");

    $$(".project-card", grid).forEach((card) => {
      const open = () => openProjectModal(card.getAttribute("data-project-id"));
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function renderTechStack() {
    const grid = $("#stackGrid");
    if (!grid) return;
    grid.innerHTML = DATA.techStack
      .map(
        (g) => `
      <div class="stack-card ${g.highlight ? "stack-highlight" : ""} reveal visible">
        <h3>${g.highlight ? "⚡ " : ""}${g.group[state.lang]}</h3>
        <div class="tech-pills">
          ${g.items.map((item) => `<span class="pill">${item}</span>`).join("")}
        </div>
      </div>`
      )
      .join("");
  }

  function renderExperience() {
    const timeline = $("#experienceTimeline");
    if (timeline) {
      timeline.innerHTML = DATA.experience
        .map(
          (exp) => `
        <article class="timeline-item reveal visible">
          <div class="timeline-meta">
            <span class="timeline-period">${exp.period}</span>
            <span class="timeline-loc">${exp.location[state.lang]}</span>
          </div>
          <h3 class="timeline-company">${exp.company}</h3>
          <div class="timeline-role">${exp.role[state.lang]}</div>
          <ul class="check-list">
            ${exp.highlights[state.lang].map((h) => `<li>${h}</li>`).join("")}
          </ul>
        </article>`
        )
        .join("");
    }

    const eduList = $("#educationList");
    if (eduList) {
      eduList.innerHTML = DATA.i18n[state.lang].experienceSection.education
        .map(
          (item) => `
        <div class="edu-row">
          <span class="edu-label">${item.label}</span>
          <span class="edu-val">${item.value}</span>
        </div>`
        )
        .join("");
    }

    const advList = $("#advantagesList");
    if (advList) {
      advList.innerHTML = DATA.i18n[state.lang].experienceSection.advantages
        .map((a) => `<li>${a}</li>`)
        .join("");
    }

    const engList = $("#engagementsList");
    if (engList) {
      engList.innerHTML = DATA.i18n[state.lang].contactSection.engagements
        .map((e) => `<li>${e}</li>`)
        .join("");
    }
  }

  function getGalleryItems() {
    return DATA.gallery || [];
  }

  function renderGallery() {
    const grid = $("#galleryGrid");
    if (!grid) return;
    const list = getGalleryItems();
    // Balanced Bento span layout for 16 items: 2*(2x2) + 2*(2x1) + 12*(1x1) = 24 cells (6 exact rows)
    const spanMap = {
      0: "span-2x2",
      4: "span-2x1",
      9: "span-2x2",
      14: "span-2x1",
    };

    grid.innerHTML = list
      .map((item, idx) => {
        const spanClass = spanMap[idx] || "";
        return `
      <figure class="bento-item ${spanClass}" data-gallery-idx="${idx}" tabindex="0" role="button">
        <img src="${item.src}" alt="${item.caption[state.lang]}" loading="lazy" />
        <span class="bento-top-badge" aria-hidden="true">↗</span>
        <figcaption class="bento-overlay">
          <span class="bento-date">${item.date}</span>
          <p class="bento-caption">${item.caption[state.lang]}</p>
        </figcaption>
      </figure>`;
      })
      .join("");

    $$(".bento-item", grid).forEach((card) => {
      const open = () => openLightbox(Number(card.getAttribute("data-gallery-idx")));
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function openLightbox(idx) {
    const list = getGalleryItems();
    if (!list.length) return;
    state.lightboxIndex = ((idx % list.length) + list.length) % list.length;
    const item = list[state.lightboxIndex];
    $("#lightboxImg").src = item.src;
    $("#lightboxImg").alt = item.caption[state.lang];
    $("#lightboxMeta").textContent = `${item.date} · ${state.lightboxIndex + 1} / ${list.length}`;
    $("#lightboxCaption").textContent = item.caption[state.lang];
    $("#lightboxModal").classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    state.lightboxIndex = -1;
    $("#lightboxModal")?.classList.remove("open");
    document.body.style.overflow = "";
  }

  function openProjectModal(projectId) {
    const p = DATA.projects.find((item) => item.id === projectId);
    if (!p) return;
    state.openProjectId = projectId;

    const labels = DATA.i18n[state.lang].projectsSection.modal;
    $("#modalBadge").textContent = p.badge[state.lang];
    $("#modalTitle").textContent = p.title[state.lang];
    $("#modalMeta").innerHTML = `
      <span>${labels.period}: <strong>${p.period}</strong></span>
      <span>•</span>
      <span>${labels.role}: <strong>${p.org}</strong></span>
    `;
    $("#modalOverviewLabel").textContent = labels.overview;
    $("#modalOverview").textContent = p.summary[state.lang];
    $("#modalRespLabel").textContent = labels.responsibilities;
    $("#modalRespList").innerHTML = p.responsibilities[state.lang]
      .map((r) => `<li>${r}</li>`)
      .join("");
    $("#modalTechLabel").textContent = labels.technologies;
    $("#modalTechPills").innerHTML = p.tech
      .map((t) => `<span class="pill pill-accent">${t}</span>`)
      .join("");

    $("#projectModal").classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeProjectModal() {
    state.openProjectId = null;
    $("#projectModal").classList.remove("open");
    document.body.style.overflow = "";
  }

  function showToast(msg) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  function renderAll() {
    applyI18nText();
    renderHeroMetrics();
    renderHeroWorkflows();
    renderAiInspector();
    renderAiPillars();
    renderServices();
    renderProjectFilters();
    renderProjects();
    renderTechStack();
    renderExperience();
    renderGallery();
    if (state.openProjectId) openProjectModal(state.openProjectId);
    if (state.lightboxIndex >= 0) openLightbox(state.lightboxIndex);
  }

  function bindEvents() {
    // Language Toggle
    $("#langToggle")?.addEventListener("click", () => {
      state.lang = state.lang === "en" ? "vi" : "en";
      localStorage.setItem("jt_lang", state.lang);
      renderAll();
    });

    // Theme Toggle
    $("#themeToggle")?.addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });

    // Mobile menu
    const navLinks = $("#navLinks");
    $("#mobileMenuBtn")?.addEventListener("click", () => {
      navLinks?.classList.toggle("open");
    });
    $$("#navLinks a").forEach((a) => {
      a.addEventListener("click", () => navLinks?.classList.remove("open"));
    });

    // Interactive AI Graph nodes
    $$(".ai-node").forEach((nodeEl) => {
      const activate = () => {
        state.activeNodeId = nodeEl.getAttribute("data-node-id");
        renderAiInspector();
      };
      nodeEl.addEventListener("click", activate);
      nodeEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });

    // Copy Email
    $("#copyEmailBtn")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(DATA.profile.email);
        showToast(`${DATA.i18n[state.lang].contactSection.copied} (${DATA.profile.email})`);
      } catch {
        showToast(DATA.profile.email);
      }
    });

    // Modal & Lightbox close + keyboard nav
    $("#modalCloseBtn")?.addEventListener("click", closeProjectModal);
    $("#projectModal")?.addEventListener("click", (e) => {
      if (e.target.id === "projectModal") closeProjectModal();
    });
    $("#lightboxCloseBtn")?.addEventListener("click", closeLightbox);
    $("#lightboxPrevBtn")?.addEventListener("click", () => openLightbox(state.lightboxIndex - 1));
    $("#lightboxNextBtn")?.addEventListener("click", () => openLightbox(state.lightboxIndex + 1));
    $("#lightboxModal")?.addEventListener("click", (e) => {
      if (e.target.id === "lightboxModal") closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (state.openProjectId) closeProjectModal();
        if (state.lightboxIndex >= 0) closeLightbox();
      } else if (state.lightboxIndex >= 0 && e.key === "ArrowLeft") {
        openLightbox(state.lightboxIndex - 1);
      } else if (state.lightboxIndex >= 0 && e.key === "ArrowRight") {
        openLightbox(state.lightboxIndex + 1);
      }
    });

    // Reveal observer
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      $$(".reveal").forEach((el) => io.observe(el));
    } else {
      $$(".reveal").forEach((el) => el.classList.add("visible"));
    }

    // Auto-cycle Enterprise AI Agent workflows gently on hero stage
    const dock = $("#heroAutoDock");
    if (dock && DATA.enterpriseWorkflows?.length > 1) {
      dock.addEventListener("mouseenter", () => { state.workflowPaused = true; });
      dock.addEventListener("mouseleave", () => { state.workflowPaused = false; });
      window.setInterval(() => {
        if (state.workflowPaused || document.hidden) return;
        const list = DATA.enterpriseWorkflows;
        const idx = list.findIndex((w) => w.id === state.activeWorkflowId);
        state.activeWorkflowId = list[(idx + 1) % list.length].id;
        renderHeroWorkflows();
      }, 4600);
    }

    // Current year
    const yr = $("#yearNow");
    if (yr) yr.textContent = String(new Date().getFullYear());
  }

  applyTheme(state.theme);
  bindEvents();
  renderAll();
})();
