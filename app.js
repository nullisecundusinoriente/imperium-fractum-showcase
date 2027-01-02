import { SITE_CONFIG } from "./site-config.js";
import { initSandbox1328 } from "./demo/sandbox-1328.js";

/* ---------- Modern Top-Layer Exit Feature Detection (animate-to-from-top-layer) ---------- */
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    return false;
  }
  const probe = document.createElement("div");
  // Intentional shorthand probe per modern-web-guidance: browsers that do not
  // animate display drop it immediately, catching Firefox bug 1882408.
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
}

async function closeTopLayer(dialog) {
  if (!dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute("data-closing", "");
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 450)),
      ]);
    }
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }
  dialog.close();
}

/* ---------- Before / After Slider ---------- */
function initCompareSlider() {
  const figure = document.getElementById("mapComparison");
  if (!figure) return;

  const stage = figure.querySelector("#compareStage");
  const range = figure.querySelector("#compareRange");
  const controls = figure.querySelector(".map-controls");
  const caption = figure.querySelector("#mapCaption");
  const status = figure.querySelector("#compareStatus");
  const original = figure.querySelector('[data-full="original"]');
  const updated = figure.querySelector('[data-full="regional"]');
  const left = stage.querySelector(".left");
  const right = stage.querySelector(".right");
  const pending = figure.querySelector(".compare-pending");
  const message = pending.querySelector('[role="status"]');
  const retry = pending.querySelector("button");

  function moveDivider() {
    const split = range.valueAsNumber;
    stage.style.setProperty("--split", `${split}%`);
    range.setAttribute("aria-valuetext", `${split}% original, ${100 - split}% updated`);
    left.hidden = split < 25;
    right.hidden = split > 75;
  }

  range.addEventListener("input", moveDivider);
  moveDivider();
  for (const el of [controls, range, stage.querySelector(".compare-handle"), figure.querySelector("#compareHelp")]) {
    el.hidden = false;
  }

  const chosenPlace = () => controls.querySelector('[data-place][aria-pressed="true"]');
  const chosenMonth = () => controls.querySelector('[data-month][aria-pressed="true"]');
  let displayedPlace;
  let displayedMonth;
  let request = 0;

  function select(place, month) {
    for (const button of controls.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button === place || button === month));
    }
  }

  async function showPair(place, month, initial = false) {
    const current = ++request;
    select(place, month);
    if (place === displayedPlace && month === displayedMonth) {
      status.textContent = "";
      return;
    }

    const title = `${place.textContent} · 1 ${month.textContent} 1328`;
    const path = `./assets/media/landscape/${place.dataset.place}-${month.dataset.month}`;
    const loadView = async (file, label, className) => {
      const image = initial ? stage.querySelector(`.${className}`) : new Image(1920, 1080);
      if (!initial) {
        image.className = className;
        image.alt = `${title}, ${label} view of ${place.dataset.scene}`;
        image.src = `${path}-${file}.webp`;
      }
      await image.decode();
      return image;
    };

    // The initial HTML pair also has to decode before we can label it as a comparison.
    if (!displayedPlace) {
      stage.hidden = true;
      caption.parentElement.hidden = true;
      pending.hidden = false;
      retry.hidden = true;
    }
    const notice = displayedPlace ? status : message;
    notice.textContent = `Loading ${title}…`;
    try {
      const [before, after] = await Promise.all([
        loadView("original", "original", "compare-before"),
        loadView("regional", "updated", "compare-after"),
      ]);
      // A newer selection owns the viewer, even if its images arrive first.
      if (current !== request) return;
      if (!initial) {
        stage.querySelector(".compare-before").replaceWith(before);
        stage.querySelector(".compare-after").replaceWith(after);
      }
      original.href = before.src;
      updated.href = after.src;
      caption.textContent = `${title} · 2,250 m`;
      notice.textContent = "";
      displayedPlace = place;
      displayedMonth = month;
      pending.hidden = true;
      stage.hidden = false;
      caption.parentElement.hidden = false;
    } catch {
      if (current !== request) return;
      if (displayedPlace) {
        select(displayedPlace, displayedMonth);
        status.textContent = `Could not load ${title}. The previous pair is still shown. Please try again.`;
      } else {
        message.textContent = `Could not load both views of ${title}.`;
        retry.hidden = false;
      }
    }
  }

  controls.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    showPair(button.dataset.place ? button : chosenPlace(), button.dataset.month ? button : chosenMonth());
  });
  retry.addEventListener("click", () => showPair(chosenPlace(), chosenMonth()));
  showPair(chosenPlace(), chosenMonth(), true);
}

/* ---------- YouTube Video Slot & Profile Config ---------- */
function initSiteConfigBindings() {
  const xLink = document.getElementById("xProfileLink");
  if (xLink) {
    if (SITE_CONFIG.xHandle) {
      xLink.href = `https://x.com/${SITE_CONFIG.xHandle.replace(/^@/, "")}`;
      xLink.textContent = `@${SITE_CONFIG.xHandle.replace(/^@/, "")} on X`;
      xLink.hidden = false;
    } else {
      xLink.hidden = true;
    }
  }

  const videoSlot = document.getElementById("youtubeShowcaseSlot");
  if (videoSlot && SITE_CONFIG.youtubeVideoId) {
    const vid = encodeURIComponent(SITE_CONFIG.youtubeVideoId.trim());
    videoSlot.innerHTML = `
      <div class="video-embed-wrap">
        <iframe
          src="https://www.youtube-nocookie.com/embed/${vid}?rel=0"
          title="Imperium Fractum 3D Strategy Map Live Comparison Showcase"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
        ></iframe>
      </div>
    `;
  }
}

/* ---------- Filterable Gallery + Light-Dismiss Native <dialog> Lightbox ---------- */
function initGalleryAndLightbox() {
  const tabs = document.querySelectorAll("[data-filter]");
  const cards = document.querySelectorAll(".shot-card");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-filter");
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-pressed", String(active));
      });
      cards.forEach((card) => {
        const cat = card.getAttribute("data-category");
        card.hidden = target !== "all" && cat !== target;
      });
    });
  });

  const dialog = document.getElementById("lightboxDialog");
  const imgEl = document.getElementById("lightboxImage");
  const titleEl = document.getElementById("lightboxTitle");
  const captionEl = document.getElementById("lightboxCaption");
  const closeBtn = document.getElementById("lightboxCloseBtn");
  if (!dialog || !imgEl || !titleEl || !captionEl) return;

  document.querySelectorAll(".shot-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const src = trigger.getAttribute("data-full-src");
      const title = trigger.getAttribute("data-title") || "Showcase Capture";
      const caption = trigger.getAttribute("data-caption") || "";
      imgEl.src = src || "";
      imgEl.alt = title;
      titleEl.textContent = title;
      captionEl.textContent = caption;
      dialog.removeAttribute("data-closing");
      dialog.showModal();
    });
  });

  closeBtn?.addEventListener("click", () => {
    closeTopLayer(dialog);
  });

  // Route native cancel (Esc / closedby light dismiss) through top-layer exit helper
  dialog.addEventListener("cancel", (event) => {
    if (!supportsTopLayerExit()) {
      event.preventDefault();
      closeTopLayer(dialog);
    }
  });

  // MANDATORY Safari fallback for <dialog closedby="any"> per light-dismiss-a-dialog guide
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (inside) return;
      closeTopLayer(dialog);
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initSiteConfigBindings();
  initCompareSlider();
  initGalleryAndLightbox();
  initSandbox1328();
});

/* ---------- Audio: play only one track at a time across the page ---------- */
document.addEventListener("play", (event) => {
  const player = event.target;
  if (!(player instanceof HTMLMediaElement)) return;
  document.querySelectorAll("audio, video").forEach((other) => {
    if (other !== player && !other.paused) other.pause();
  });
}, true);
