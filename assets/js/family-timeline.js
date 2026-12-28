// Timeline rail on family_tree.html: shows the time of the generation in view
// and highlights its card.
// Reads the data-year attribute of the main-line cards (negative = BC).
(function () {
  const rail = document.getElementById("ftTime");
  const cards = Array.from(document.querySelectorAll(".ft-card[data-year]"));
  if (!rail || !cards.length) return;

  const START = -1050;
  const END = 2000;
  const place = (year) => ((year - START) / (END - START)) * 100 + "%";
  const label = document.documentElement.lang === "zh"
    ? (year) => (year < 0 ? "前" + -year + "年" : (year < 100 ? "公元" + Math.max(year, 1) : year) + "年")
    : (year) => (year < 0 ? -year + " BC" : year < 100 ? "AD " + Math.max(year, 1) : String(year));

  rail.innerHTML = [-1000, -500, 1, 500, 1000, 1500, 2000]
    .map((y) => `<span class="ft-tick" style="top:${place(y)}"><span>${label(y)}</span></span>`)
    .join("") + '<span class="ft-now"><span></span></span>';
  const now = rail.querySelector(".ft-now");
  const nowText = now.firstElementChild;
  const ticks = Array.from(rail.querySelectorAll(".ft-tick"));

  let points = [];
  let current = null; // the card (or folded title) highlighted now

  function measure() {
    const middle = (el) => {
      const box = el.getBoundingClientRect();
      return box.top + window.scrollY + box.height / 2;
    };
    points = [];
    let lastFold = null;
    cards.forEach(function (card) {
      const fold = card.closest("details:not([open])");
      if (!fold) {
        points.push({ y: middle(card), year: Number(card.dataset.year), el: card });
      } else if (fold !== lastFold && !fold.closest("#before")) {
        // A folded era counts once, at its title, with the middle of its years.
        // "Before Yanzi" is skipped while folded, so the page starts at Yanzi.
        const years = Array.from(fold.querySelectorAll("[data-year]"), (c) => Number(c.dataset.year));
        const title = fold.querySelector("summary");
        points.push({ y: middle(title), year: (years[0] + years[years.length - 1]) / 2, el: title });
      }
      lastFold = fold;
    });
    update();
  }

  function update() {
    if (!points.length) return;
    // The reading line sits near the middle of the window. It slides down from
    // the top at the start of the page and on to the bottom at the end, so that
    // the first and last generations are both reached.
    const height = window.innerHeight;
    const max = Math.max(document.documentElement.scrollHeight - height, 1);
    const scroll = Math.min(Math.max(window.scrollY, 0), max);
    const mid = height * 0.45;
    const start = Math.min(mid, max * 0.45);
    const end = Math.min(height - mid, max * 0.55);
    let offset = mid;
    if (scroll < start) offset = (mid * scroll) / start;
    else if (scroll > max - end) offset = height - ((height - mid) * (max - scroll)) / end;
    const line = scroll + offset;

    let year = points[points.length - 1].year;
    if (line <= points[0].y) {
      year = points[0].year;
    } else {
      for (let i = 1; i < points.length; i++) {
        if (line <= points[i].y) {
          const a = points[i - 1];
          const b = points[i];
          year = a.year + ((line - a.y) / (b.y - a.y)) * (b.year - a.year);
          break;
        }
      }
    }
    // Highlight the card nearest to the reading line
    const nearest = points.reduce((a, b) => (Math.abs(b.y - line) < Math.abs(a.y - line) ? b : a)).el;
    if (nearest !== current) {
      if (current) current.classList.remove("ft-current");
      nearest.classList.add("ft-current");
      current = nearest;
    }

    now.style.top = place(year);
    // Hide a tick label while the marker is over it
    ticks.forEach(function (tick) {
      const gap = Math.abs(tick.offsetTop - now.offsetTop);
      tick.firstElementChild.style.visibility = gap < 22 ? "hidden" : "";
    });
    nowText.textContent = label(Math.round(year / 10) * 10);
  }

  let queued = false;
  window.addEventListener("scroll", function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      update();
    });
  }, { passive: true });

  // Re-measure when the layout changes: resize, fonts loading, unfolding
  new ResizeObserver(measure).observe(document.getElementById("main-content"));
  window.addEventListener("resize", measure);
  document.addEventListener("toggle", measure, true); // a section was folded or unfolded
  measure();
})();
