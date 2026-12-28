(function () {
  "use strict";

  const STORE = {
    theme: "nsTheme",
    user: "nsUser",
    users: "nsAccounts",
    brief: "nsBrief",
    saved: "nsSavedWork",
    quotes: "nsQuotes",
    estimator: "nsEstimate",
    promo: "nsPromoApplied",
    redirect: "redirectAfterLogin",
    action: "nsPendingAction",
    inquiry: "nsInquiries"
  };
  const services = {
    brand: { name: "Brand identity", price: 6500 },
    web: { name: "Web design & development", price: 9500 },
    commerce: { name: "E-commerce", price: 12000 },
    audit: { name: "UI/UX audit", price: 3200 },
    retainer: { name: "Ongoing retainer", price: 3500 }
  };
  const projects = [
    { id: "stillform", name: "Stillform", category: "E-Commerce", tags: ["Branding", "E-Commerce"], type: "one", label: "stillform", subtitle: "A quieter kind of care", problem: "Stillform made thoughtful essentials, but their online store didn't reflect the care behind the product.", solution: "We built a calmer brand world and a frictionless shopping experience that brings the product story to life.", metric: "+142%", metricLabel: "conversions", colors: "Sage · Oat · Ink", tech: "Shopify · Strategy · Identity" },
    { id: "monograph", name: "Monograph", category: "Websites", tags: ["Websites", "Branding"], type: "two", label: "MONO\\nGRAPH", subtitle: "Ideas made tangible", problem: "A growing independent publisher needed a digital home that could give an eclectic catalog a confident point of view.", solution: "A flexible editorial system that puts the work first and lets curious readers find their next favorite.", metric: "+68%", metricLabel: "time on site", colors: "Terracotta · Paper · Charcoal", tech: "Webflow · Art direction · CMS" },
    { id: "vela", name: "Vela Health", category: "Product UI", tags: ["Product UI", "Branding"], type: "three", label: "Vela", subtitle: "Care that moves with you", problem: "Vela's care platform was powerful but hard to navigate for the people who needed it most.", solution: "We simplified core journeys and created an accessible, reassuring product language for patients and providers.", metric: "3.2×", metricLabel: "task completion", colors: "Lavender · Plum · Cloud", tech: "Figma · Product strategy · Design system" },
    { id: "common-ground", name: "Common Ground", category: "Branding", tags: ["Branding", "Websites"], type: "four", label: "common\\nground", subtitle: "A better way to grow", problem: "A climate-minded food collective was ready to grow beyond word-of-mouth without losing its community roots.", solution: "An optimistic identity and clear digital platform that makes local impact easy to discover and join.", metric: "+91%", metricLabel: "new memberships", colors: "Citrus · Leaf · Warm white", tech: "Identity · Web design · Webflow" },
    { id: "form-and-field", name: "Form & Field", category: "E-Commerce", tags: ["E-Commerce", "Websites"], type: "five", label: "FORM & FIELD", subtitle: "Objects for everyday rituals", problem: "A small-batch homeware label had outgrown a patchwork storefront and needed a stronger path to purchase.", solution: "We refreshed the product storytelling and designed a streamlined commerce experience around considered buying.", metric: "+84%", metricLabel: "revenue per visitor", colors: "Clay · Moss · Cream", tech: "Shopify · UX · Photography direction" },
    { id: "orbit", name: "Orbit Finance", category: "Product UI", tags: ["Product UI", "Websites"], type: "six", label: "orbit", subtitle: "Money, in perspective", problem: "First-time investors needed a less intimidating way to understand their financial future.", solution: "A human-centered dashboard and onboarding flow that turns complex information into confident next steps.", metric: "-39%", metricLabel: "onboarding drop-off", colors: "Cobalt · Mint · Midnight", tech: "Product UI · Prototyping · Design system" }
  ];

  function read(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) {
      console.error("Northstar localStorage read failed:", error);
      return fallback;
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Northstar localStorage write failed:", error);
      toast("Your browser couldn't save this change.");
    }
  }
  function remove(key) {
    try { localStorage.removeItem(key); } catch (error) { console.error("Northstar localStorage remove failed:", error); }
  }
  function money(amount) { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount); }
  function currentUrl() { return location.pathname + location.search + location.hash; }
  function toast(message) {
    let node = document.querySelector(".toast");
    if (!node) {
      node = document.createElement("div");
      node.className = "toast";
      node.setAttribute("role", "status");
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { node.classList.remove("show"); }, 2800);
  }

  const header = document.querySelector("[data-site-header]");
  const footer = document.querySelector("[data-site-footer]");
  const user = read(STORE.user, null);
  const here = location.pathname.split("/").pop() || "index.html";

  if (here === "dashboard.html" && !user) {
    write(STORE.redirect, currentUrl());
    location.replace("login.html");
    return;
  }

  function renderHeader() {
    if (!header) return;
    const accountControls = user
      ? '<div class="profile-menu"><button class="profile-trigger" aria-expanded="false"><span class="profile-avatar">' + escapeHtml(initials(user.name)) + '</span><span>' + escapeHtml(user.name.split(" ")[0]) + '⌄</span></button><div class="profile-dropdown"><a href="dashboard.html">Client Dashboard</a><a href="about.html#contact">Start a Project</a><a href="dashboard.html#saved-list">Saved Work</a><button type="button" data-action="logout">Log Out</button></div></div>'
      : '<a class="nav-auth-link login-link" href="login.html">Log in</a>';
    header.innerHTML = '<header class="site-header"><div class="nav-inner"><a class="brand" href="index.html" aria-label="Northstar Studio home"><span class="brand-mark">N</span><span>Northstar Studio</span></a><nav class="nav-links" aria-label="Main navigation"><a href="services.html">Services</a><a href="work.html">Work</a><a href="pricing.html">Pricing</a><a href="about.html">About</a></nav><div class="nav-actions"><button class="icon-button" data-action="theme" aria-label="Toggle light and dark mode" title="Toggle theme"><span class="theme-icon">☾</span></button><button class="bag-button" data-action="open-drawer" aria-label="Open brief drawer"><span class="bag-icon">⌑</span><span class="bag-label">Brief</span><span class="count-pill" id="brief-count">0</span></button>' + accountControls + '<button class="mobile-toggle" aria-label="Open menu" aria-expanded="false"><span></span><span></span></button></div></div></header>';
  }
  function renderFooter() {
    if (!footer) return;
    footer.innerHTML = '<footer class="site-footer"><div class="wrap"><div class="footer-main"><div class="footer-brand"><a class="brand" href="index.html"><span class="brand-mark">N</span><span>Northstar Studio</span></a><p>Independent by design. Here to make your next move matter.</p></div><div class="footer-col"><span>EXPLORE</span><a href="services.html">Services</a><a href="work.html">Selected work</a><a href="pricing.html">Pricing</a><a href="about.html">Our studio</a></div><div class="footer-col"><span>YOUR SPACE</span><a href="dashboard.html">Client dashboard</a><a href="login.html">Log in / Sign up</a><button data-action="open-drawer">Open your brief</button></div><div class="footer-col"><span>SAY HELLO</span><a class="footer-contact" href="mailto:hello@northstar.studio">hello@northstar.studio</a><button data-action="copy-email">Copy email address</button><a href="https://www.instagram.com/" target="_blank" rel="noreferrer">Instagram ↗</a><a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">LinkedIn ↗</a></div></div><div class="footer-bottom"><span>© 2026 Northstar Studio. Made with intention.</span><span>Static demo · Your data stays in this browser.</span></div></div></footer>';
  }
  function renderOverlays() {
    const overlays = document.createElement("div");
    overlays.innerHTML = '<div class="drawer-backdrop" data-action="close-overlays"></div><aside class="brief-drawer" aria-label="Project brief drawer" aria-hidden="true"><div class="drawer-head"><h2>Your project brief</h2><button class="drawer-close" data-action="close-overlays" aria-label="Close brief">×</button></div><p class="drawer-intro">Collect the ideas and services you’d like to explore with us.</p><div class="drawer-items"></div><div class="promo-box"><input id="promo-input" type="text" placeholder="Promo code" aria-label="Promo code"><button data-action="apply-promo">Apply</button></div><div class="promo-status" aria-live="polite"></div><div class="drawer-total"><span>Estimated total</span><span id="drawer-total">$0</span></div><button class="button button-dark button-full drawer-submit" data-action="submit-quote">Submit project brief ↗</button><small class="fine-print">A first conversation, not a commitment.</small></aside><div class="modal-backdrop" data-action="close-overlays"></div><section class="case-modal" role="dialog" aria-modal="true" aria-label="Case study"><div class="modal-top"><span class="eyebrow">NORTHSTAR CASE STUDY</span><button class="drawer-close" data-action="close-overlays" aria-label="Close case study">×</button></div><div class="modal-content"></div></section><section class="brief-modal" role="dialog" aria-modal="true" aria-label="New project brief"><div class="modal-top"><span class="eyebrow">LET’S GET STARTED</span><button class="drawer-close" data-action="close-overlays" aria-label="Close form">×</button></div><h2>Tell us the big idea.</h2><p>A few details are enough to get a good conversation started.</p><form id="new-brief-form"><label>Project name<input class="input" name="title" required placeholder="e.g. Our new digital home"></label><label>What are you hoping to make?<textarea class="input" name="message" rows="3" required placeholder="Tell us a little about the opportunity..."></textarea></label><button class="button button-dark">Save project brief ↗</button></form></section>';
    document.body.appendChild(overlays);
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]; });
  }
  function initials(name) { return String(name || "NS").split(/\s+/).slice(0, 2).map(function (part) { return part.charAt(0).toUpperCase(); }).join(""); }
  function allBrief() { return read(STORE.brief, []); }
  function briefCount() {
    const count = document.querySelector("#brief-count");
    if (count) count.textContent = allBrief().length;
  }
  function updateBriefDrawer() {
    const holder = document.querySelector(".drawer-items");
    if (!holder) return;
    const items = allBrief();
    if (!items.length) holder.innerHTML = '<div class="drawer-empty"><span>Your brief is a blank canvas.<br>Add a service or package to get started.</span></div>';
    else holder.innerHTML = items.map(function (item, index) {
      return '<div class="brief-line"><div><strong>' + escapeHtml(item.name) + '</strong><small>' + (item.custom ? "Project estimate" : "Studio service") + '</small></div><div><strong>' + money(item.price) + '</strong><button data-action="remove-service" data-index="' + index + '" aria-label="Remove ' + escapeHtml(item.name) + '">Remove</button></div></div>';
    }).join("");
    const subtotal = items.reduce(function (sum, item) { return sum + Number(item.price || 0); }, 0);
    const discount = read(STORE.promo, false) ? Math.round(subtotal * .15) : 0;
    document.querySelector("#drawer-total").textContent = money(subtotal - discount);
    document.querySelector(".promo-status").textContent = read(STORE.promo, false) ? "LAUNCH15 applied — 15% off your first project." : "";
    briefCount();
  }
  function addBrief(item) {
    const items = allBrief();
    if (!items.some(function (existing) { return existing.id === item.id; })) {
      items.push(item);
      write(STORE.brief, items);
      updateBriefDrawer();
      toast(item.name + " added to your brief.");
    } else toast("That item is already in your brief.");
  }
  function showDrawer() {
    updateBriefDrawer();
    document.querySelector(".brief-drawer").classList.add("open");
    document.querySelector(".drawer-backdrop").classList.add("open");
    document.querySelector(".brief-drawer").setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }
  function closeOverlays() {
    document.querySelector(".brief-drawer").classList.remove("open");
    document.querySelector(".drawer-backdrop").classList.remove("open");
    document.querySelector(".modal-backdrop").classList.remove("open");
    document.querySelector(".case-modal").classList.remove("open");
    document.querySelector(".brief-modal").classList.remove("open");
    document.querySelector(".brief-drawer").setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }
  function requireLogin(action, message) {
    write(STORE.action, action);
    write(STORE.redirect, currentUrl());
    toast(message || "Please log in or create a free client account to continue.");
    setTimeout(function () { location.href = "login.html"; }, 650);
  }
  function loginRedirect() {
    return read(STORE.redirect, null) || "dashboard.html";
  }
  function handlePendingAction() {
    const action = read(STORE.action, null);
    if (!action || here === "login.html") return;
    remove(STORE.action);
    remove(STORE.redirect);
    if (action.type === "save-work") {
      const saved = read(STORE.saved, []);
      if (!saved.includes(action.projectId)) saved.push(action.projectId);
      write(STORE.saved, saved);
      renderDashboard();
      toast("Project saved to your moodboard.");
    } else if (action.type === "package") {
      addBrief({ id: "package-" + action.name.toLowerCase().replace(/\s+/g, "-"), name: action.name + " package", price: action.price });
      showDrawer();
    } else if (action.type === "lock-estimate" || action.type === "submit-quote") {
      toast("Your brief is ready. Submit it whenever you're ready.");
      showDrawer();
    } else if (action.type === "new-brief") {
      showBriefModal();
    }
  }
  function renderTheme() {
    const theme = read(STORE.theme, "light");
    document.documentElement.dataset.theme = theme;
    const icon = document.querySelector(".theme-icon");
    if (icon) icon.textContent = theme === "dark" ? "☀" : "☾";
  }
  function renderWork() {
    const grid = document.querySelector("#portfolio-grid");
    if (!grid) return;
    let filter = "All";
    const search = document.querySelector("#project-search");
    function paint() {
      const query = search.value.trim().toLowerCase();
      const filtered = projects.filter(function (project) {
        return (filter === "All" || project.tags.includes(filter)) &&
          (!query || (project.name + " " + project.tags.join(" ") + " " + project.subtitle).toLowerCase().includes(query));
      });
      grid.innerHTML = filtered.map(function (project) {
        return '<article class="portfolio-card" tabindex="0" role="button" data-project-id="' + project.id + '" aria-label="Open ' + project.name + ' case study"><div class="project-art project-art-' + project.type + '"><span class="project-display">' + escapeHtml(project.label).replace(/\\n/g, "<br>") + '</span><span class="project-badge">' + escapeHtml(project.subtitle) + '</span></div><div class="tile-meta"><div><h3>' + escapeHtml(project.name) + '</h3><div class="project-tags">' + project.tags.map(function (tag) { return "<span>" + escapeHtml(tag) + "</span>"; }).join("") + '</div></div><span>↗</span></div></article>';
      }).join("");
      document.querySelector("#no-results").hidden = filtered.length !== 0;
    }
    document.querySelectorAll("[data-filter]").forEach(function (button) {
      button.addEventListener("click", function () {
        filter = button.dataset.filter;
        document.querySelectorAll("[data-filter]").forEach(function (option) { option.classList.toggle("active", option === button); });
        paint();
      });
    });
    search.addEventListener("input", paint);
    grid.addEventListener("click", function (event) {
      const card = event.target.closest("[data-project-id]");
      if (card) openCaseStudy(card.dataset.projectId);
    });
    grid.addEventListener("keydown", function (event) {
      if ((event.key === "Enter" || event.key === " ") && event.target.matches("[data-project-id]")) {
        event.preventDefault();
        openCaseStudy(event.target.dataset.projectId);
      }
    });
    paint();
  }
  function projectArt(project) {
    return '<div class="modal-art project-art project-art-' + project.type + '"><span class="project-display">' + escapeHtml(project.label).replace(/\\n/g, "<br>") + '</span><span class="project-badge">' + escapeHtml(project.subtitle) + '</span></div>';
  }
  function openCaseStudy(id) {
    const project = projects.find(function (item) { return item.id === id; });
    if (!project) return;
    const saved = read(STORE.saved, []).includes(id);
    document.querySelector(".modal-content").innerHTML = '<h2>' + escapeHtml(project.name) + '</h2><p>' + escapeHtml(project.subtitle) + ' · ' + escapeHtml(project.tags.join(" / ")) + '</p>' + projectArt(project) + '<div class="modal-details"><div><h3>The challenge</h3><p>' + escapeHtml(project.problem) + '</p></div><div><h3>Our approach</h3><p>' + escapeHtml(project.solution) + '</p></div></div><div class="metric-row"><div class="metric"><strong>' + escapeHtml(project.metric) + '</strong><small>' + escapeHtml(project.metricLabel) + '</small></div><div class="metric"><strong>01→01</strong><small>One close-knit team</small></div></div><div class="modal-footer"><span class="modal-tags">' + escapeHtml(project.colors) + ' · ' + escapeHtml(project.tech) + '</span><div class="modal-actions"><button class="button button-outline" data-action="save-project" data-project-id="' + id + '">' + (saved ? "Saved ✓" : "Save to moodboard") + '</button><a class="button button-dark" href="about.html#contact">Build something similar ↗</a></div></div>';
    document.querySelector(".modal-backdrop").classList.add("open");
    document.querySelector(".case-modal").classList.add("open");
    document.body.classList.add("no-scroll");
  }
  function saveProject(id) {
    if (!user) {
      requireLogin({ type: "save-work", projectId: id });
      return;
    }
    const saved = read(STORE.saved, []);
    if (!saved.includes(id)) saved.push(id);
    write(STORE.saved, saved);
    openCaseStudy(id);
    toast("Project saved to your moodboard.");
    renderDashboard();
  }
  function updateEstimate() {
    const type = document.querySelector("#estimate-type");
    if (!type) return;
    const pages = Number(document.querySelector("#page-count").value);
    const speed = document.querySelector('input[name="speed"]:checked').value;
    const selected = Array.from(document.querySelectorAll("[data-addon]:checked")).map(function (input) { return input.value; });
    const bases = { web: 9500, brand: 6500, commerce: 12000, product: 8500 };
    const addons = { seo: 900, copy: 1500, motion: 1200, cms: 1000 };
    const base = bases[type.value] + (type.value === "brand" ? 0 : Math.max(0, pages - 5) * 650);
    const extras = selected.reduce(function (sum, key) { return sum + addons[key]; }, 0);
    const multiplier = speed === "rush" ? 1.25 : 1;
    const low = Math.round((base + extras) * multiplier / 100) * 100;
    const high = Math.round((low * 1.45 + 1100) / 100) * 100;
    document.querySelector("#page-output").textContent = pages + (pages === 1 ? " page" : " pages");
    document.querySelector("#estimate-price").innerHTML = money(low) + ' <small>– ' + money(high) + "</small>";
    document.querySelector("#estimate-timeline").textContent = (speed === "rush" ? "About 3–5 weeks · Priority pace" : "About 6–9 weeks · Standard pace");
    write(STORE.estimator, { type: type.value, pages: pages, speed: speed, addons: selected, low: low, high: high });
  }
  function setupEstimator() {
    if (!document.querySelector("#estimate-type")) return;
    const estimate = read(STORE.estimator, null);
    if (estimate) {
      document.querySelector("#estimate-type").value = estimate.type;
      document.querySelector("#page-count").value = estimate.pages;
      document.querySelector('input[name="speed"][value="' + estimate.speed + '"]').checked = true;
      document.querySelectorAll("[data-addon]").forEach(function (input) { input.checked = estimate.addons.includes(input.value); });
    }
    document.querySelectorAll("#estimate-type, #page-count, [data-addon], input[name=speed]").forEach(function (input) {
      input.addEventListener("input", updateEstimate);
      input.addEventListener("change", updateEstimate);
    });
    updateEstimate();
  }
  function handleAuth() {
    const form = document.querySelector("#auth-form");
    if (!form) return;
    let mode = "login";
    const nameInput = document.querySelector("#auth-name");
    const confirmWrap = document.querySelector("#confirm-wrap");
    function setMode(next) {
      mode = next;
      document.querySelectorAll("[data-auth-tab]").forEach(function (tab) { tab.classList.toggle("active", tab.dataset.authTab === mode); });
      const signup = mode === "signup";
      nameInput.hidden = !signup;
      nameInput.parentElement.hidden = !signup;
      confirmWrap.hidden = !signup;
      document.querySelector("#auth-title").textContent = signup ? "Let's make it official." : "Welcome back.";
      document.querySelector("#auth-subtitle").textContent = signup ? "Create your free client account." : "Pick up right where you left off.";
      document.querySelector("#auth-submit").innerHTML = (signup ? "Create account" : "Log in") + " <span>↗</span>";
      document.querySelector("#auth-password").autocomplete = signup ? "new-password" : "current-password";
      document.querySelector("#auth-error").textContent = "";
    }
    document.querySelectorAll("[data-auth-tab]").forEach(function (tab) { tab.addEventListener("click", function () { setMode(tab.dataset.authTab); }); });
    const intent = read(STORE.action, null);
    if (intent) {
      document.querySelector("#auth-notice").hidden = false;
      document.querySelector("#auth-notice").textContent = "Please log in or create a free client account to continue. We’ve saved your place.";
    }
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const email = document.querySelector("#auth-email").value.trim().toLowerCase();
      const password = document.querySelector("#auth-password").value;
      const name = nameInput.value.trim();
      const error = document.querySelector("#auth-error");
      error.textContent = "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { error.textContent = "Enter a valid email address."; return; }
      if (password.length < 6) { error.textContent = "Your password needs at least 6 characters."; return; }
      const accounts = read(STORE.users, []);
      let account;
      if (mode === "signup") {
        if (name.length < 1) { error.textContent = "Please enter your name."; return; }
        if (password !== document.querySelector("#auth-confirm").value) { error.textContent = "Those passwords don’t match."; return; }
        if (accounts.some(function (item) { return item.email === email; })) { error.textContent = "An account with that email already exists. Please log in."; return; }
        account = { email: email, password: password, name: name, company: "" };
        accounts.push(account);
        write(STORE.users, accounts);
      } else {
        account = accounts.find(function (item) { return item.email === email && item.password === password; });
        if (!account) { error.textContent = "We couldn’t find a matching account. Create one to get started."; return; }
      }
      const session = { email: account.email, name: account.name, company: account.company || "" };
      write(STORE.user, session);
      const target = loginRedirect();
      remove(STORE.redirect);
      toast("Welcome to the studio, " + session.name.split(" ")[0] + ".");
      location.href = target;
    });
  }
  function renderDashboard() {
    if (here !== "dashboard.html" || !user) return;
    const latestUser = read(STORE.user, user);
    document.querySelector("#welcome-name").textContent = latestUser.name.split(" ")[0];
    document.querySelector("#profile-name").value = latestUser.name;
    document.querySelector("#profile-company").value = latestUser.company || "";
    const quotes = read(STORE.quotes, []);
    document.querySelector("#request-count").textContent = quotes.length + (quotes.length === 1 ? " request" : " requests");
    document.querySelector("#quote-list").innerHTML = quotes.length ? quotes.map(function (quote) {
      return '<div class="quote-item"><div><strong>' + escapeHtml(quote.title) + '</strong><small>' + escapeHtml(quote.date) + (quote.total ? " · " + money(quote.total) : "") + '</small></div><span class="status-badge ' + (quote.status === "Approved" ? "status-approved" : "") + '">' + escapeHtml(quote.status) + '</span></div>';
    }).join("") : '<p class="empty-dashboard">Nothing in motion just yet. Your next project could be the first.</p>';
    const saved = read(STORE.saved, []);
    const savedProjects = saved.map(function (id) { return projects.find(function (project) { return project.id === id; }); }).filter(Boolean);
    document.querySelector("#saved-list").innerHTML = savedProjects.length ? savedProjects.map(function (project) {
      return '<div class="saved-item"><div><strong>' + escapeHtml(project.name) + '</strong><small>' + escapeHtml(project.tags.join(" · ")) + '</small></div><button data-action="unsave-project" data-project-id="' + project.id + '" aria-label="Remove saved project">×</button></div>';
    }).join("") : '<p class="empty-dashboard">Your moodboard is waiting for its first spark. Save a case study you love.</p>';
    const items = allBrief();
    document.querySelector("#dashboard-brief").innerHTML = items.length ? '<ul class="brief-summary-list">' + items.map(function (item) { return "<li><span>" + escapeHtml(item.name) + "</span><strong>" + money(item.price) + "</strong></li>"; }).join("") + "</ul>" : '<p class="empty-dashboard">Your project brief is ready to take shape.</p>';
  }
  function showBriefModal() {
    document.querySelector(".modal-backdrop").classList.add("open");
    document.querySelector(".brief-modal").classList.add("open");
    document.body.classList.add("no-scroll");
  }
  function addQuote(title) {
    if (!user) { requireLogin({ type: "submit-quote" }); return; }
    const items = allBrief();
    const total = items.reduce(function (sum, item) { return sum + item.price; }, 0);
    const quotes = read(STORE.quotes, []);
    quotes.unshift({ title: title || "New project inquiry", total: total ? Math.round(total * (read(STORE.promo, false) ? .85 : 1)) : 0, date: new Date().toLocaleDateString(), status: "Under Review" });
    write(STORE.quotes, quotes);
    remove(STORE.brief);
    write(STORE.promo, false);
    updateBriefDrawer();
    renderDashboard();
    closeOverlays();
    toast("Your project brief is with us. We’ll be in touch soon.");
  }
  function setupGlobalActions() {
    document.addEventListener("click", function (event) {
      const actionNode = event.target.closest("[data-action]");
      if (actionNode) {
        const action = actionNode.dataset.action;
        if (action === "open-drawer") { event.preventDefault(); showDrawer(); }
        if (action === "close-overlays") closeOverlays();
        if (action === "theme") {
          const next = read(STORE.theme, "light") === "dark" ? "light" : "dark";
          write(STORE.theme, next); renderTheme();
        }
        if (action === "add-service") {
          const key = actionNode.dataset.addService;
          if (services[key]) addBrief({ id: key, name: services[key].name, price: services[key].price });
        }
        if (action === "remove-service") {
          const items = allBrief(); items.splice(Number(actionNode.dataset.index), 1); write(STORE.brief, items); updateBriefDrawer(); renderDashboard();
        }
        if (action === "apply-promo") {
          const code = document.querySelector("#promo-input").value.trim().toUpperCase();
          if (code === "LAUNCH15") { write(STORE.promo, true); updateBriefDrawer(); toast("LAUNCH15 applied — 15% off your first project."); }
          else { document.querySelector(".promo-status").textContent = "That code didn’t work. Try LAUNCH15."; }
        }
        if (action === "submit-quote") addQuote();
        if (action === "lock-estimate") {
          const estimate = read(STORE.estimator, null);
          if (estimate) addBrief({ id: "estimate-" + JSON.stringify(estimate), name: "Project estimate (" + estimate.pages + " pages)", price: estimate.low, custom: true });
          if (!user) requireLogin({ type: "lock-estimate" });
          else { showDrawer(); toast("Estimate added to your brief."); }
        }
        if (action === "save-project") saveProject(actionNode.dataset.projectId);
        if (action === "logout") {
          remove(STORE.user); toast("You’ve logged out."); setTimeout(function () { location.href = "index.html"; }, 350);
        }
        if (action === "copy-email") {
          const text = "hello@northstar.studio";
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast("Email address copied."); }).catch(function () { toast(text); });
          else toast(text);
        }
        if (action === "new-brief") {
          if (!user) requireLogin({ type: "new-brief" });
          else showBriefModal();
        }
        if (action === "unsave-project") {
          write(STORE.saved, read(STORE.saved, []).filter(function (id) { return id !== actionNode.dataset.projectId; }));
          renderDashboard(); toast("Removed from your moodboard.");
        }
        if (action === "package") {
          const packageData = { type: "package", name: actionNode.dataset.package, price: Number(actionNode.dataset.packagePrice) };
          if (!user) requireLogin(packageData);
          else { addBrief({ id: "package-" + packageData.name.toLowerCase().replace(/\s+/g, "-"), name: packageData.name + " package", price: packageData.price }); showDrawer(); }
        }
      }
      if (event.target.closest(".profile-trigger")) {
        const menu = document.querySelector(".profile-menu");
        menu.classList.toggle("open");
        menu.querySelector(".profile-trigger").setAttribute("aria-expanded", menu.classList.contains("open") ? "true" : "false");
      } else if (!event.target.closest(".profile-menu")) {
        const menu = document.querySelector(".profile-menu");
        if (menu) menu.classList.remove("open");
      }
      if (event.target.closest(".mobile-toggle")) {
        const siteHeader = document.querySelector(".site-header");
        const open = siteHeader.classList.toggle("menu-open");
        event.target.closest(".mobile-toggle").setAttribute("aria-expanded", open ? "true" : "false");
      }
      const navLink = event.target.closest(".nav-links a");
      if (navLink) document.querySelector(".site-header").classList.remove("menu-open");
    });
    document.addEventListener("keydown", function (event) { if (event.key === "Escape") closeOverlays(); });
    document.querySelectorAll("[data-add-service]").forEach(function (button) { button.dataset.action = "add-service"; });
    document.querySelectorAll("[data-package]").forEach(function (button) { button.dataset.action = "package"; });
    document.querySelectorAll("[data-action=lock-estimate]").forEach(function (button) { button.dataset.action = "lock-estimate"; });
  }
  function setupForms() {
    document.querySelectorAll("[data-contact-form]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const data = new FormData(form);
        const inquiries = read(STORE.inquiry, []);
        inquiries.unshift({ name: data.get("name") || (user && user.name) || "Client", email: data.get("email") || (user && user.email) || "", message: data.get("message"), date: new Date().toLocaleDateString() });
        write(STORE.inquiry, inquiries);
        form.reset();
        toast("Thanks for reaching out. Your note is saved in this browser.");
      });
    });
    const profileForm = document.querySelector("#profile-form");
    if (profileForm) profileForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const session = read(STORE.user, user);
      session.name = document.querySelector("#profile-name").value.trim();
      session.company = document.querySelector("#profile-company").value.trim();
      if (!session.name) { toast("Please add a display name."); return; }
      write(STORE.user, session);
      const accounts = read(STORE.users, []);
      const account = accounts.find(function (item) { return item.email === session.email; });
      if (account) { account.name = session.name; account.company = session.company; write(STORE.users, accounts); }
      toast("Profile saved.");
      location.reload();
    });
    const newBrief = document.querySelector("#new-brief-form");
    if (newBrief) newBrief.addEventListener("submit", function (event) {
      event.preventDefault();
      const data = new FormData(newBrief);
      const quotes = read(STORE.quotes, []);
      quotes.unshift({ title: data.get("title"), note: data.get("message"), total: 0, date: new Date().toLocaleDateString(), status: "Under Review" });
      write(STORE.quotes, quotes);
      newBrief.reset(); closeOverlays(); renderDashboard(); toast("Your project brief has been saved.");
    });
  }
  function setupPricing() {
    const buttons = document.querySelectorAll("[data-billing]");
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        buttons.forEach(function (item) { item.classList.toggle("active", item === button); });
        const mode = button.dataset.billing;
        document.querySelectorAll(".price-amount").forEach(function (price) {
          price.querySelector("span").textContent = price.dataset[mode];
          price.querySelector("[data-period]").textContent = mode === "monthly" ? "per month" : (price.dataset.project === "Let's talk" ? "custom scope" : "one-time");
        });
      });
    });
  }
  function setupProcessTimeline() {
    const steps = document.querySelectorAll("[data-process-step]");
    steps.forEach(function (step) {
      function activate() {
        const wasActive = step.classList.contains("is-active");
        steps.forEach(function (item) {
          item.classList.remove("is-active");
          item.setAttribute("aria-pressed", "false");
        });
        if (!wasActive) {
          step.classList.add("is-active");
          step.setAttribute("aria-pressed", "true");
        }
      }
      step.addEventListener("click", activate);
      step.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activate();
        }
      });
    });
  }

  renderHeader();
  renderFooter();
  renderOverlays();
  renderTheme();
  updateBriefDrawer();
  renderWork();
  setupEstimator();
  handleAuth();
  renderDashboard();
  setupGlobalActions();
  setupForms();
  setupPricing();
  setupProcessTimeline();
  handlePendingAction();
})();
