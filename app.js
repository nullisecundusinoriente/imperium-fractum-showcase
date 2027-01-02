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
function initBattlefield() {
  const panel = document.getElementById("fieldComparison");
  if (!panel) return;
  const stage = panel.querySelector(".field-stage");
  const range = panel.querySelector("input");
  const status = panel.querySelector(".field-status");
  const controls = panel.querySelector(".field-switch");
  const buttons = controls.querySelectorAll("button");
  const badges = stage.querySelectorAll(".compare-badge");
  const links = panel.querySelectorAll(".field-links a");
  const title = panel.querySelector(".field-reading strong");
  const description = panel.querySelector(".field-reading span");
  const views = {
    rear: {
      key: "crecy-rear", title: title.textContent, description: description.textContent,
      alt: Array.from(stage.querySelectorAll("img"), (img) => img.alt),
    },
    front: {
      key: "crecy-front", title: "Crécy · Facing the English line",
      description: "Find the standard bearer near the centre. Compare the rows of archers on either side of it.",
      alt: ["Earlier front rank of archers in matching coats.", "The same rank with a mix of padded coats, mail and helmets."],
    },
    archers: {
      key: "archers", title: "Longbowmen · Equipment study",
      description: "Five archers in the same pose. The different hoods, helmets and coat lengths are easier to see against a plain background.",
      alt: ["One English longbow model repeated five times.", "Five English longbow models standing side by side."],
    },
    spears: {
      key: "spears", title: "Spearmen · A change of kit",
      description: "Follow the man at the far left. The armoury issues coats of plates and taller shields. The men keep their spears.",
      files: ["original", "issued"], labels: ["Original kit", "Issued kit"],
      alt: ["Five spearmen before the equipment order.", "The same five men with reinforced arms and tall blue pavises."],
    },
  };

  function divide() {
    const percent = range.valueAsNumber;
    stage.style.setProperty("--split", percent + "%");
    badges[0].hidden = percent < 28;
    badges[1].hidden = percent > 72;
    range.setAttribute("aria-label", "Reveal " + badges[0].textContent.toLowerCase() + " view");
    range.setAttribute("aria-valuetext", percent + "% " + badges[0].textContent + ", " +
      (100 - percent) + "% " + badges[1].textContent);
  }

  // Keep the last complete pair on screen until both images from the next view decode.
  let request = 0;
  async function show(id) {
    const version = ++request;
    const view = views[id];
    const labels = view.labels || ["Earlier", "Current"];
    const files = view.files || ["earlier", "current"];
    panel.setAttribute("aria-busy", "true");
    status.textContent = "Loading " + view.title + "…";
    try {
      const images = await Promise.all(files.map(async (file, i) => {
        const img = new Image();
        img.className = i ? "compare-after" : "compare-before";
        img.alt = view.alt[i];
        img.src = "./assets/media/battlefield/" + view.key + "-" + file + ".webp";
        await img.decode();
        return img;
      }));
      if (version !== request) return;
      if (images[0].naturalWidth !== images[1].naturalWidth ||
          images[0].naturalHeight !== images[1].naturalHeight) throw new Error("Unmatched views");
      stage.querySelectorAll("img").forEach((old, i) => old.replaceWith(images[i]));
      stage.dataset.fieldView = id;
      title.textContent = view.title;
      description.textContent = view.description;
      buttons.forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.field === id)));
      links.forEach((link, i) => {
        link.href = images[i].src;
        link.textContent = labels[i] + " ↗";
        badges[i].textContent = labels[i];
      });
      divide();
      status.textContent = "";
      stage.hidden = false;
    } catch {
      if (version !== request) return;
      status.textContent = "Could not load both views. Select the view again to retry.";
      if (!Array.from(stage.querySelectorAll("img")).every((img) => img.naturalWidth)) stage.hidden = true;
    } finally {
      if (version === request) panel.removeAttribute("aria-busy");
    }
  }

  range.addEventListener("input", divide);
  buttons.forEach((btn) => btn.addEventListener("click", () => show(btn.dataset.field)));
  controls.hidden = false;
  range.hidden = false;
  stage.querySelector(".compare-handle").hidden = false;
  divide();
  show("rear");
}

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

  document.querySelectorAll(".shot-trigger, .field-enlarge").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      if (trigger.tagName === "A") {
        if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
      }
      const src = trigger.getAttribute("data-full-src") || trigger.getAttribute("href");
      const title = trigger.getAttribute("data-title") || "Showcase Capture";
      const caption = trigger.getAttribute("data-caption") || trigger.closest("figure")?.querySelector("figcaption span")?.textContent || "";
      imgEl.src = src || "";
      imgEl.alt = trigger.querySelector("img")?.alt || title;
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
  initBattlefield();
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
