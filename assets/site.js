"use strict";

const settings = window.SOLID_PEAK || {};
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
document.body.classList.add("enhanced");
document.querySelector("[data-year]").textContent = new Date().getFullYear();

// Use the same media query as the stylesheet so resizing resets the menu.
const mobile = window.matchMedia("(max-width: 640px)");
const menu = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menu.firstElementChild.textContent = open ? "×" : "☰";
}

function syncMenu() {
  setMenu(false);
  menu.hidden = !mobile.matches;
}

syncMenu();
mobile.addEventListener("change", syncMenu);
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", (event) => {
  if (event.target.closest("a") && mobile.matches) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});

// Reveal each section once. Content remains visible without observer support.
if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove("pending");
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08 });

  for (const element of document.querySelectorAll(".reveal")) {
    if (element.getBoundingClientRect().top > window.innerHeight) {
      element.classList.add("pending");
      reveal.observe(element);
    }
  }
}

const backTop = document.querySelector(".back-top");
function updateBackTop() {
  backTop.hidden = window.scrollY < 420;
}
updateBackTop();
window.addEventListener("scroll", updateBackTop, { passive: true });
backTop.addEventListener("click", () => {
  const topLink = document.querySelector(".site-header .brand");
  topLink.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
});

// Stop autoplay while the user interacts, the tab is hidden or motion is reduced.
const carousel = document.querySelector("[data-carousel]");
if (carousel) {
  const slides = [...carousel.querySelectorAll("[data-slide]")];
  const dots = [...carousel.querySelectorAll("[data-dot]")];
  const controls = carousel.querySelector(".hero-controls");
  const pauseButton = carousel.querySelector("[data-pause]");
  const count = carousel.querySelector("[data-count]");
  let index = 0;
  let timer;
  let paused = reducedMotion.matches;
  let hovering = false;
  let focused = false;

  function showSlide(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, position) => {
      const active = position === index;
      slide.classList.toggle("active", active);
      slide.inert = !active;
      slide.setAttribute("aria-hidden", String(!active));
      dots[position].setAttribute("aria-pressed", String(active));
    });
    count.textContent = [index + 1, slides.length].map((n) => String(n).padStart(2, "0")).join(" / ");
  }

  function schedule() {
    window.clearInterval(timer);
    if (!paused && !hovering && !focused && !document.hidden) {
      timer = window.setInterval(() => showSlide(index + 1), 7500);
    }
  }

  function updatePause() {
    pauseButton.textContent = paused ? "▶" : "Ⅱ";
    pauseButton.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
    schedule();
  }

  controls.hidden = false;
  carousel.querySelector("[data-prev]").addEventListener("click", () => showSlide(index - 1));
  carousel.querySelector("[data-next]").addEventListener("click", () => showSlide(index + 1));
  dots.forEach((dot, position) => dot.addEventListener("click", () => showSlide(position)));
  pauseButton.addEventListener("click", () => {
    paused = !paused;
    updatePause();
  });
  carousel.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hovering = true;
    schedule();
  });
  carousel.addEventListener("pointerleave", () => {
    hovering = false;
    schedule();
  });
  carousel.addEventListener("focusin", () => {
    focused = true;
    schedule();
  });
  carousel.addEventListener("focusout", (event) => {
    focused = carousel.contains(event.relatedTarget);
    schedule();
  });
  document.addEventListener("visibilitychange", schedule);
  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) paused = true;
    updatePause();
  });
  updatePause();
}

// Keep image navigation scoped to the gallery that opened the dialog.
const lightbox = document.querySelector(".lightbox");
if (lightbox && typeof lightbox.showModal === "function") {
  const image = lightbox.querySelector("img");
  const caption = lightbox.querySelector("figcaption");
  let photos = [];
  let index = 0;
  let opener;

  function showPhoto(next) {
    index = (next + photos.length) % photos.length;
    const photo = photos[index];
    image.src = photo.href;
    image.alt = photo.querySelector("img").alt;
    caption.textContent = image.alt + " · " + (index + 1) + " / " + photos.length;
  }

  document.querySelectorAll("[data-gallery]").forEach((gallery) => {
    gallery.addEventListener("click", (event) => {
      const photo = event.target.closest("[data-photo]");
      if (!photo || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      photos = [...gallery.querySelectorAll("[data-photo]")];
      opener = photo;
      showPhoto(photos.indexOf(photo));
      lightbox.showModal();
    });
  });

  lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.querySelector("[data-lightbox-prev]").addEventListener("click", () => showPhoto(index - 1));
  lightbox.querySelector("[data-lightbox-next]").addEventListener("click", () => showPhoto(index + 1));
  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showPhoto(index - 1);
    if (event.key === "ArrowRight") showPhoto(index + 1);
  });
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener("close", () => opener.focus());
}

// Only render published contact data. Use DOM APIs for all configurable text.
function makeLink(href, label) {
  const link = document.createElement("a");
  link.href = href;
  link.textContent = label;
  return link;
}

for (const target of document.querySelectorAll("[data-contact-details], [data-footer-contact]")) {
  if (settings.email || settings.phone) target.replaceChildren();
  if (settings.email) target.append(makeLink("mailto:" + settings.email, settings.email));
  if (settings.phone) {
    target.append(makeLink("tel:" + settings.phone.replace(/[^+\d]/g, ""), settings.phone));
    const whatsappNumber = settings.phone.replace(/\D/g, "");
    if (whatsappNumber) {
      const whatsapp = makeLink("https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent("Hello Solid Peak, I would like to discuss a project."));
      whatsapp.target = "_blank";
      whatsapp.rel = "noopener noreferrer";
      whatsapp.setAttribute("aria-label", "Chat with Solid Peak on WhatsApp (opens in a new tab)");
      target.append(whatsapp);
    }
  }
}

const socialPaths = {
  instagram: ["Instagram", "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z"],
  linkedin: ["LinkedIn", "M4 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM2.5 9h3v12h-3ZM9 9h3v1.6A4.5 4.5 0 0 1 16 8.7c3.2 0 5 2 5 5.5V21h-3v-6.3c0-2-.9-3.1-2.6-3.1S12 12.8 12 15v6H9Z"]
};

const socials = document.querySelector("[data-socials]");
for (const [platform, [label, pathData]] of Object.entries(socialPaths)) {
  const href = settings[platform];
  if (!href || !href.startsWith("https://")) continue;
  socials.querySelector("p")?.remove();
  const link = makeLink(href, "");
  link.className = "round";
  link.setAttribute("aria-label", label);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS(svg.namespaceURI, "path");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  path.setAttribute("d", pathData);
  svg.append(path);
  link.append(svg);
  socials.append(link);
}

// Native constraints catch invalid addresses and missing fields. Trim text
// before checking lengths so whitespace alone cannot satisfy the form.
const form = document.querySelector("#project-form");
if (form) {
  const status = form.querySelector(".form-status");
  const name = form.elements.namedItem("name");
  const message = form.elements.namedItem("message");
  form.querySelector("button[type=submit]").disabled = false;

  form.addEventListener("input", (event) => {
    if (event.target === name || event.target === message) event.target.setCustomValidity("");
    status.replaceChildren();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    name.setCustomValidity(name.value.trim() ? "" : "Enter your full name.");
    message.setCustomValidity(message.value.trim().length >= 15 ? "" : "Write at least 15 characters about your project.");
    if (!form.reportValidity()) return;

    if (!settings.email) {
      status.textContent = "The enquiry email is unavailable. Your details are still in the form.";
    } else {
      const data = new FormData(form);
      const body = [
        "Name: " + name.value.trim(),
        "Email: " + String(data.get("email")).trim(),
        "Phone: " + (String(data.get("phone") || "").trim() || "Not provided"),
        "Project location: " + data.get("location"),
        "",
        message.value.trim()
      ].join("\r\n");
      const href = "mailto:" + settings.email + "?subject=" + encodeURIComponent("Solid Peak project enquiry") + "&body=" + encodeURIComponent(body);
      status.replaceChildren("Your enquiry is ready. Your email app will open with the details filled in; review it and press Send. ", makeLink(href, "Open email draft."));
    }
    status.focus();
  });
}
