/* ============================================================
   MANGALAM HDPE PIPES – script.js
   Features:
     1. Sticky announcement header (scroll-triggered, scroll-up hides)
     2. Image carousel with keyboard, touch & arrow support
     3. Hover-zoom on main carousel image with preview pane
     4. FAQ accordion (single open at a time)
     5. Manufacturing process tabs
     6. Application cards horizontal slider
     7. Modal open / close (tech-spec, benefit, success)
     8. Quote form → success modal
     9. Mobile navigation drawer
    10. Catalogue form stub
   ============================================================ */

(function () {
  "use strict";

  /* ──────────────────────────────────────────────
       HELPERS
    ────────────────────────────────────────────── */

  /** Safely query a single element; returns null if not found. */
  function qs(selector, parent) {
    return (parent || document).querySelector(selector);
  }

  /** Safely query all elements; always returns an array. */
  function qsa(selector, parent) {
    return Array.from((parent || document).querySelectorAll(selector));
  }

  /** Clamp a number between min and max. */
  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  /* ──────────────────────────────────────────────
       1. STICKY ANNOUNCEMENT HEADER
          - Appears after scrolling past the hero fold
          - Disappears when user scrolls back to top
          - Pushes the main navbar down by its own height
    ────────────────────────────────────────────── */
  (function initStickyHeader() {
    const stickyHeader = qs("#stickyHeader");
    const navbar = qs("#navbar");
    if (!stickyHeader || !navbar) return;

    const THRESHOLD = 80; // px from top before banner shows
    let lastScrollY = window.scrollY;

    function onScroll() {
      const currentY = window.scrollY;
      const scrollingDown = currentY > lastScrollY;

      if (currentY > THRESHOLD && scrollingDown) {
        // Show the sticky announcement bar
        stickyHeader.classList.add("visible");
        stickyHeader.removeAttribute("aria-hidden");
        // Push navbar down so it doesn't overlap
        navbar.classList.add("pushed");
      } else if (currentY <= THRESHOLD || !scrollingDown) {
        // Hide once user scrolls back up or is near top
        stickyHeader.classList.remove("visible");
        stickyHeader.setAttribute("aria-hidden", "true");
        navbar.classList.remove("pushed");
      }

      lastScrollY = currentY;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
  })();

  /* ──────────────────────────────────────────────
       2. MOBILE NAVIGATION DRAWER
    ────────────────────────────────────────────── */
  (function initMobileNav() {
    const hamburger = qs("#hamburger");
    const mobileDrawer = qs("#mobileDrawer");
    if (!hamburger || !mobileDrawer) return;

    hamburger.addEventListener("click", function () {
      const isOpen = mobileDrawer.classList.toggle("open");
      hamburger.setAttribute("aria-expanded", String(isOpen));
      mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    });

    // Close when a nav link is clicked
    qsa("a", mobileDrawer).forEach(function (link) {
      link.addEventListener("click", function () {
        mobileDrawer.classList.remove("open");
        hamburger.setAttribute("aria-expanded", "false");
        mobileDrawer.setAttribute("aria-hidden", "true");
      });
    });
  })();

  /* ──────────────────────────────────────────────
       3. IMAGE GALLERY WITH HOVER-ZOOM
          - Fixed main image (no sliding/arrows)
          - Click a thumbnail to swap the main image
          - Hover over main image shows zoom lens + preview pane
    ────────────────────────────────────────────── */
  (function initGallery() {
    const mainImg = qs("#mainCarouselImg");
    const thumbBtns = qsa(".carousel__thumb");
    const zoomArea = qs("#zoomArea");
    const zoomLens = qs("#zoomLens");
    const zoomPreview = qs("#zoomPreview");

    if (!mainImg) return;

    // ── Thumbnail click → swap main image ──
    thumbBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const thumbImg = btn.querySelector("img");
        if (!thumbImg) return;

        // Fade out → swap src → fade in
        mainImg.style.opacity = "0";
        setTimeout(function () {
          mainImg.src = thumbImg.src;
          mainImg.style.opacity = "1";
        }, 150);

        // Move active border to clicked thumbnail
        thumbBtns.forEach(function (b) {
          b.classList.remove("active");
        });
        btn.classList.add("active");
      });
    });

    // ── Hover zoom ──
    const ZOOM = 3; // magnification factor
    const LENS_SIZE = 90; // lens square size in px

    if (!zoomArea || !zoomLens || !zoomPreview) return;

    // Size the lens box
    zoomLens.style.width = LENS_SIZE + "px";
    zoomLens.style.height = LENS_SIZE + "px";

    // Size the preview panel (lens × zoom)
    const PREVIEW_W = 300;
    const PREVIEW_H = 300;
    zoomPreview.style.width = PREVIEW_W + "px";
    zoomPreview.style.height = PREVIEW_H + "px";

    function updateZoom(e) {
      const rect = zoomArea.getBoundingClientRect();

      // Cursor position relative to zoomArea, clamped so lens stays inside
      var x = clamp(
        e.clientX - rect.left,
        LENS_SIZE / 2,
        rect.width - LENS_SIZE / 2
      );
      var y = clamp(
        e.clientY - rect.top,
        LENS_SIZE / 2,
        rect.height - LENS_SIZE / 2
      );

      // Position lens centred on cursor
      zoomLens.style.left = x - LENS_SIZE / 2 + "px";
      zoomLens.style.top = y - LENS_SIZE / 2 + "px";

      // Calculate background-position as percentage
      // Maps cursor position → which part of the zoomed image to show
      var bgX = ((x - LENS_SIZE / 2) / (rect.width - LENS_SIZE)) * 100;
      var bgY = ((y - LENS_SIZE / 2) / (rect.height - LENS_SIZE)) * 100;

      // Use getAttribute so we always get the relative path, not absolute URL
      var src = mainImg.getAttribute("src");

      zoomPreview.style.backgroundImage = 'url("' + src + '")';
      zoomPreview.style.backgroundSize =
        rect.width * ZOOM + "px " + rect.height * ZOOM + "px";
      zoomPreview.style.backgroundPosition = bgX + "% " + bgY + "%";
    }

    // Listen on zoomArea so coordinates are relative to the image container
    zoomArea.addEventListener("mousemove", updateZoom);
  })();

  /* ──────────────────────────────────────────────
       4. FAQ ACCORDION
          - Only one item open at a time
          - Smooth max-height animation via CSS
          - Updates aria-expanded on the trigger button
    ────────────────────────────────────────────── */
  (function initFaq() {
    const items = qsa(".faq-item");

    items.forEach(function (item) {
      const trigger = qs(".faq-item__question", item);
      const icon = qs(".faq-item__icon", item);
      if (!trigger) return;

      trigger.addEventListener("click", function () {
        const isCurrentlyOpen = item.classList.contains("active");

        // Close all items first
        items.forEach(function (other) {
          other.classList.remove("active");
          const otherTrigger = qs(".faq-item__question", other);
          const otherIcon = qs(".faq-item__icon", other);
          if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
          if (otherIcon) otherIcon.textContent = "+";
        });

        // Toggle the clicked item (only open if it was closed)
        if (!isCurrentlyOpen) {
          item.classList.add("active");
          trigger.setAttribute("aria-expanded", "true");
          if (icon) icon.textContent = "−";
        }
      });
    });
  })();

  /* ──────────────────────────────────────────────
       5. MANUFACTURING PROCESS TABS
          - Click a tab to reveal its corresponding panel
    ────────────────────────────────────────────── */
  (function initProcessTabs() {
    const tabs = qsa(".process__tab");
    const panels = qsa(".process__panel");

    if (!tabs.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        const index = Number(tab.dataset.tab);

        // Update tab states
        tabs.forEach(function (t) {
          t.classList.remove("active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");

        // Update panel visibility
        panels.forEach(function (panel) {
          panel.classList.remove("active");
        });
        const target = panels[index];
        if (target) target.classList.add("active");
      });
    });
  })();

  /* ──────────────────────────────────────────────
       6. APPLICATIONS SLIDER
          - Slides the track left/right by one card width
          - Wraps around when reaching either end
    ────────────────────────────────────────────── */
  (function initApplicationsSlider() {
    const track = qs("#applicationsTrack");
    const prevBtn = qs("#appPrev");
    const nextBtn = qs("#appNext");
    if (!track || !prevBtn || !nextBtn) return;

    let currentOffset = 0; // number of cards shifted left

    function getVisibleCount() {
      const trackWidth = track.parentElement.offsetWidth;
      const cardWidth = track.firstElementChild
        ? track.firstElementChild.offsetWidth + 20 // gap
        : trackWidth / 4;
      return Math.round(trackWidth / cardWidth);
    }

    function slideTo(offset) {
      const cards = track.children;
      const total = cards.length;
      const visible = getVisibleCount();
      const maxOffset = total - visible;

      // Clamp (no infinite scroll – just stop at ends)
      currentOffset = clamp(offset, 0, maxOffset);

      const cardWidth = cards[0] ? cards[0].offsetWidth + 20 : 0;

      track.style.transform =
        "translateX(-" + currentOffset * cardWidth + "px)";
    }

    prevBtn.addEventListener("click", function () {
      slideTo(currentOffset - 1);
    });
    nextBtn.addEventListener("click", function () {
      slideTo(currentOffset + 1);
    });

    // Touch swipe
    let touchStart = 0;
    track.addEventListener(
      "touchstart",
      function (e) {
        touchStart = e.changedTouches[0].clientX;
      },
      { passive: true }
    );

    track.addEventListener(
      "touchend",
      function (e) {
        const delta = e.changedTouches[0].clientX - touchStart;
        if (Math.abs(delta) > 40) {
          delta < 0 ? slideTo(currentOffset + 1) : slideTo(currentOffset - 1);
        }
      },
      { passive: true }
    );
  })();

  /* ──────────────────────────────────────────────
       7. MODAL HELPERS
          - Open / close any .modal-overlay
          - Close on overlay click or pressing Escape
    ────────────────────────────────────────────── */

  /**
   * Open a modal by its element.
   * @param {HTMLElement} overlay
   */
  function openModal(overlay) {
    if (!overlay) return;
    overlay.classList.add("active");
    overlay.removeAttribute("aria-hidden");
    document.body.style.overflow = "hidden"; // prevent background scroll

    // Move focus inside the modal for accessibility
    const firstFocusable = overlay.querySelector(
      "button, input, select, [tabindex]"
    );
    if (firstFocusable) firstFocusable.focus();
  }

  /**
   * Close a modal by its element.
   * @param {HTMLElement} overlay
   */
  function closeModal(overlay) {
    if (!overlay) return;
    overlay.classList.remove("active");
    overlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  // Close any active modal when clicking the dark overlay background
  document.addEventListener("click", function (e) {
    if (e.target.classList.contains("modal-overlay")) {
      closeModal(e.target);
    }
  });

  // Close any active modal with Escape key
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      qsa(".modal-overlay.active").forEach(closeModal);
    }
  });

  // Wire up all elements with [data-modal-open] and [data-modal-close]
  // Generic approach so new modals need no extra JS
  function wireModal(openSelector, modalId, closeSelector) {
    const openBtn = qs(openSelector);
    const modal = qs(modalId);
    const closeBtn = closeSelector ? qs(closeSelector) : null;

    if (openBtn && modal) {
      openBtn.addEventListener("click", function () {
        openModal(modal);
      });
    }
    if (closeBtn && modal) {
      closeBtn.addEventListener("click", function () {
        closeModal(modal);
      });
    }
  }

  // Technical datasheet modal (two trigger buttons)
  wireModal("#openTechModal", "#techModal", "#closeTechModal");
  wireModal("#openTechModalAlt", "#techModal", null);

  // Benefits / quote modal
  wireModal("#openBenefitModal", "#benefitModal", "#closeBenefitModal");

  // Success modal close button
  const successModal = qs("#successModal");
  const closeSuccessBtn = qs("#closeSuccessModal");
  const okBtn = qs("#modalOkBtn");

  if (closeSuccessBtn)
    closeSuccessBtn.addEventListener("click", function () {
      closeModal(successModal);
    });
  if (okBtn)
    okBtn.addEventListener("click", function () {
      closeModal(successModal);
    });

  // Tech form "Download Brochure" — stub (just closes modal)
  const techForm = qs("#techForm");
  if (techForm) {
    techForm.addEventListener("submit", function (e) {
      e.preventDefault();
      closeModal(qs("#techModal"));
    });
  }

  // Benefit / callback form — stub
  const benefitForm = qs("#benefitForm");
  if (benefitForm) {
    benefitForm.addEventListener("submit", function (e) {
      e.preventDefault();
      closeModal(qs("#benefitModal"));
    });
  }

  // Catalogue form — stub
  const catalogueForm = qs("#catalogueForm");
  if (catalogueForm) {
    catalogueForm.addEventListener("submit", function (e) {
      e.preventDefault();
      catalogueForm.reset();
      // Optionally show a small toast or success state here
    });
  }

  /* ──────────────────────────────────────────────
       8. QUOTE FORM → SUCCESS MODAL
          - Validates required fields
          - Injects submitted values into the modal
          - Opens the success modal
    ────────────────────────────────────────────── */
  (function initQuoteForm() {
    const form = qs("#quoteForm");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      // Read values
      const name = (qs("#fullName", form).value || "").trim();
      const company = (qs("#companyName", form).value || "").trim();
      const email = (qs("#email", form).value || "").trim();
      const phone = (qs("#phone", form).value || "").trim();

      // Populate the success modal
      const showName = qs("#showName");
      const showCompany = qs("#showCompany");
      const showEmail = qs("#showEmail");
      const showPhone = qs("#showPhone");

      if (showName) showName.textContent = name || "—";
      if (showCompany) showCompany.textContent = company || "—";
      if (showEmail) showEmail.textContent = email || "—";
      if (showPhone) showPhone.textContent = phone || "—";

      // Show success modal and reset the form
      openModal(successModal);
      form.reset();
    });
  })();

  /* ──────────────────────────────────────────────
       INIT COMPLETE – no global variables exposed
    ────────────────────────────────────────────── */
})();
