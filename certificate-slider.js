function initCertificateSlider(root, certificates) {
  const stage = root.querySelector(".certificate-stage");
  const caption = root.querySelector(".certificate-info");
  const title = caption.querySelector("h3");
  const details = caption.querySelector("p");
  const counter = root.querySelector(".certificate-counter");
  const previous = root.querySelector("[data-previous]");
  const next = root.querySelector("[data-next]");
  const autoplayButton = root.querySelector("[data-autoplay]");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const total = certificates.length;
  const firstPreview = certificates.findIndex(certificate => certificate.pdf);
  const firstPreviewGroup = certificates.findIndex((_, index) =>
    index >= 2 && index + 2 < total && certificates.slice(index - 2, index + 3).every(certificate => certificate.pdf)
  );
  let active = firstPreviewGroup >= 0 ? firstPreviewGroup : Math.max(0, firstPreview);
  let autoplay = true;
  let inView = false;
  let timer;
  let drag;
  let suppressClick = false;

  function showIssuerCard(slide, certificate) {
    slide.classList.add("certificate-issuer-slide");
    const card = document.createElement("span");
    card.className = "certificate-issuer-card";
    const issuer = document.createElement("span");
    issuer.className = "certificate-issuer";
    issuer.textContent = certificate.issuer;
    const name = document.createElement("strong");
    name.textContent = certificate.title;
    const date = document.createElement("span");
    date.className = "certificate-issuer-date";
    date.textContent = certificate.date ?? "";
    card.append(issuer, name, date);
    slide.replaceChildren(card);
  }

  const slides = certificates.map((certificate, index) => {
    const slide = document.createElement(certificate.pdf ? "a" : "button");
    slide.className = "certificate-slide";
    slide.dataset.index = index;
    slide.draggable = false;
    if (certificate.pdf) {
      slide.href = "certificates/" + certificate.pdf;
      slide.target = "_blank";
      slide.rel = "noopener noreferrer";
      const preview = document.createElement("img");
      preview.alt = "";
      preview.draggable = false;
      preview.loading = "lazy";
      preview.decoding = "async";
      preview.addEventListener("error", () => showIssuerCard(slide, certificate), { once: true });
      preview.src = "certificates/previews/" + certificate.pdf.replace(/\.pdf$/i, ".jpg");
      slide.append(preview);
    } else {
      slide.type = "button";
      showIssuerCard(slide, certificate);
    }
    stage.append(slide);
    return slide;
  });

  function scheduleAutoplay() {
    clearTimeout(timer);
    const enabled = autoplay && !motion.matches && total > 1;
    autoplayButton.hidden = motion.matches || total < 2;
    autoplayButton.setAttribute("aria-label", (enabled ? "Pause" : "Start") + " certificate autoplay");
    autoplayButton.firstElementChild.className = enabled ? "fas fa-pause" : "fas fa-play";
    if (enabled && inView && !document.hidden && !root.matches(":hover, :focus-within")) {
      timer = setTimeout(() => select(active + 1, false), 9000);
    }
  }

  function select(index, manual = true) {
    if (manual) autoplay = false;
    const focusedSlide = stage.contains(document.activeElement);
    active = (index + total) % total;
    const certificate = certificates[active];
    caption.setAttribute("aria-live", manual ? "polite" : "off");
    title.textContent = certificate.title;
    details.textContent = [certificate.issuer, certificate.date].filter(Boolean).join(" · ");
    counter.textContent = String(active + 1).padStart(2, "0") + " / " + String(total).padStart(2, "0");
    slides.forEach((slide, slideIndex) => {
      const halfway = Math.floor(total / 2);
      const offset = (slideIndex - active + total + halfway) % total - halfway;
      const centered = offset === 0;
      slide.style.setProperty("--position", Math.max(-3, Math.min(3, offset)));
      slide.dataset.position = offset;
      slide.setAttribute("aria-hidden", String(Math.abs(offset) > 2));
      slide.tabIndex = centered && certificates[slideIndex].pdf ? 0 : -1;
      slide.setAttribute("aria-label", (centered
        ? (certificate.pdf ? "Open PDF for " : "Certificate details for ")
        : "Focus certificate ") + certificates[slideIndex].title);
      if (!certificates[slideIndex].pdf) slide.setAttribute("aria-disabled", String(centered));
      if (Math.abs(offset) <= 2 && slide.firstElementChild instanceof HTMLImageElement) {
        slide.firstElementChild.loading = "eager";
      }
    });
    if (focusedSlide) (certificate.pdf ? slides[active] : next).focus({ preventScroll: true });
    scheduleAutoplay();
  }

  previous.addEventListener("click", () => select(active - 1));
  next.addEventListener("click", () => select(active + 1));
  autoplayButton.addEventListener("click", () => {
    autoplay = !autoplay;
    scheduleAutoplay();
  });
  root.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    select(active + (event.key === "ArrowLeft" ? -1 : 1));
  });

  stage.addEventListener("click", event => {
    if (suppressClick) {
      event.preventDefault();
      return;
    }
    const slide = event.target.closest(".certificate-slide");
    if (!slide) return;
    const index = Number(slide.dataset.index);
    if (index !== active || !certificates[index].pdf) {
      event.preventDefault();
      if (index !== active) select(index);
    } else {
      autoplay = false;
      scheduleAutoplay();
    }
  });

  stage.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary) return;
    suppressClick = false;
    drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, moving: false };
    clearTimeout(timer);
  });
  stage.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    const distance = event.clientX - drag.startX;
    if (!drag.moving && Math.abs(distance) > 9 && Math.abs(distance) > Math.abs(event.clientY - drag.startY)) {
      drag.moving = true;
      stage.setPointerCapture(event.pointerId);
      stage.classList.add("is-dragging");
    }
    if (drag.moving && !motion.matches) {
      stage.style.setProperty("--drag-offset", Math.min(90, Math.max(-90, distance * 0.55)) + "px");
    }
  });

  function finishDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const distance = event.clientX - drag.startX;
    const moved = drag.moving;
    drag = undefined;
    stage.classList.remove("is-dragging");
    stage.style.removeProperty("--drag-offset");
    if (moved) {
      suppressClick = true;
      autoplay = false;
      setTimeout(() => { suppressClick = false; }, 0);
      if (event.type === "pointerup" && Math.abs(distance) >= 28) {
        select(active + (distance < 0 ? 1 : -1));
        return;
      }
    }
    scheduleAutoplay();
  }
  stage.addEventListener("pointerup", finishDrag);
  stage.addEventListener("pointercancel", finishDrag);
  stage.addEventListener("pointerleave", event => {
    if (!drag?.moving) finishDrag(event);
  });
  root.addEventListener("mouseenter", scheduleAutoplay);
  root.addEventListener("mouseleave", scheduleAutoplay);
  root.addEventListener("focusin", scheduleAutoplay);
  root.addEventListener("focusout", () => setTimeout(scheduleAutoplay, 0));
  motion.addEventListener("change", scheduleAutoplay);
  document.addEventListener("visibilitychange", scheduleAutoplay);
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    scheduleAutoplay();
  }, { threshold: 0.35 });
  observer.observe(root);
  select(active, false);
}

const certificateSlider = document.querySelector("[data-certificate-slider]");
if (certificateSlider && portfolioCertificates.length) initCertificateSlider(certificateSlider, portfolioCertificates);
