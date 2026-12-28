(function () {
  const body = document.body;
  const headerMode = body ? body.getAttribute("data-header") : null;
  const isProjectHeader = headerMode === "project";
  const basePath = (body && body.getAttribute("data-base")) || "";
  const homeHref = basePath + "index.html";
  const isChinese = document.documentElement.lang === "zh";
  const langQuery = isChinese ? "?lang=zh" : ""; // keeps the language from page to page

  // Header text: English, or Chinese on pages opened with ?lang=zh
  const text = isChinese
    ? { name: "颜培郅", menu: "菜单", home: "首页", gallery: "画作", album: "相册", events: "活动", awards: "奖项" }
    : { name: "Peizhi Yan", menu: "Menu", home: "Home", gallery: "Art Works", album: "Album", events: "Events", awards: "Awards" };

  // Navigation (in header) for project homepages
  const projectNav = `
    <nav id="site-nav" class="site-nav">
    </nav>
  `;

  // Navigation (in header) for homepage
  const fullNav = `
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">${text.menu}</button>
    <nav id="site-nav" class="site-nav">
      <a href="${homeHref}${langQuery}">${text.home}</a>
      <a href="${basePath}gallery.html${langQuery}">${text.gallery}</a>
      <a href="${basePath}album.html${langQuery}">${text.album}</a>
      <a href="${basePath}events.html${langQuery}">${text.events}</a>
      <a href="${basePath}awards.html${langQuery}">${text.awards}</a>
      <a class="lang-toggle" href="${homeHref}?lang=zh">中文</a>
    </nav>
  `;

  const headerMarkup = `
    <a class="skip-link" href="#main-content">Skip to content</a>
    <header class="site-header">
      <div class="header-inner">
        <a class="brand" href="${homeHref}${langQuery}">
          <div>
            <span class="brand-name">${text.name}</span>
            <span class="brand-sub">Ph.D. Computer Engineering</span>
          </div>
        </a>
        ${isProjectHeader ? projectNav : fullNav}
      </div>
    </header>
  `;

  const footerMarkup = `
    <footer class="site-footer">
      <div class="footer-links">
        <a href="https://www.linkedin.com/in/peizhi-yan/"><i class="fa fa-linkedin"></i> LinkedIn</a>
        <a href="https://github.com/PeizhiYan"><i class="fa fa-github"></i> GitHub</a>
        <a href="mailto:yan@auroratns.com"><i class="fa fa-envelope"></i> Email</a>
      </div>
      <div>© Matthew (Peizhi) Yan 2017–<span id="currentYear"></span></div>
    </footer>
  `;

  const headerEl = document.getElementById("site-header");
  if (headerEl) {
    headerEl.innerHTML = headerMarkup;
  }

  const footerEl = document.getElementById("site-footer");
  if (footerEl) {
    footerEl.innerHTML = footerMarkup;
  }

  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const current = window.location.pathname.split("/").pop() || "index.html";
  const langToggle = document.querySelector(".lang-toggle");
  if (langToggle) {
    if (body.hasAttribute("data-lang-switch")) {
      // Pages holding both languages switch with ?lang=zh
      langToggle.setAttribute("href", isChinese ? current : current + "?lang=zh");
      langToggle.textContent = isChinese ? "English" : "中文";
    } else {
      langToggle.setAttribute("href", homeHref + "?lang=zh");
      langToggle.textContent = "中文";
    }
  }
  document.querySelectorAll(".site-nav a").forEach(function (link) {
    const href = link.getAttribute("href");
    if (!href) return;
    const linkPath = href.split(/[?#]/)[0];
    const linkName = linkPath.startsWith("/") ? linkPath.split("/").pop() : linkPath;
    if (linkName === current && link !== langToggle) {
      link.classList.add("active");
    }
  });

  const header = document.querySelector(".site-header");
  if (header) {
    const navToggle = header.querySelector(".nav-toggle");
    const nav = header.querySelector("#site-nav");
    if (navToggle && nav) {
      navToggle.addEventListener("click", function () {
        const isOpen = header.classList.toggle("nav-open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
      });

      // Close the menu when clicking outside on small screens
      document.addEventListener("click", function (event) {
        if (!header.classList.contains("nav-open")) return;
        if (!window.matchMedia("(max-width: 768px)").matches) return;
        if (!header.contains(event.target)) {
          header.classList.remove("nav-open");
          navToggle.setAttribute("aria-expanded", "false");
        }
      });
    }

    const onScroll = function () {
      const shouldShrink = window.scrollY > 30;
      header.classList.toggle("shrink", shouldShrink);
      document.body.classList.toggle("header-shrink", shouldShrink);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
})();
