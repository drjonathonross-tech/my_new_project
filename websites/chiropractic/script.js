(function () {
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav");
  const navLinks = document.querySelectorAll(".site-nav a");
  const form = document.getElementById("contact-form");
  const formNote = document.getElementById("form-note");
  const yearEl = document.getElementById("year");

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      const isOpen = siteNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });
    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        siteNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  const revealTargets = document.querySelectorAll(".pillar, .service, .process-card, .contact-form, .location-card, .section-photo, .hero-visual, .edu-card, .article-card, .video-card, .sparq-card, .credentials-column, .ce-card");
  revealTargets.forEach(function (el) { el.classList.add("reveal"); });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(function (el) { observer.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("is-visible"); });
  }

  document.querySelectorAll(".video-frame[data-youtube-id]").forEach(function (frame) {
    const id = (frame.getAttribute("data-youtube-id") || "").trim();
    if (!id) return;
    frame.innerHTML =
      '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) +
      '" title="Educational video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
  });

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const subject = encodeURIComponent("Appointment Request — " + form.name.value.trim());
      const body = encodeURIComponent(
        "Name: " + form.name.value.trim() + "\n" +
        "Phone: " + form.phone.value.trim() + "\n" +
        "Email: " + form.email.value.trim() + "\n" +
        "Preferred location: " + form.location.options[form.location.selectedIndex].text + "\n" +
        "Concern: " + form.concern.options[form.concern.selectedIndex].text + "\n\n" +
        (form.message.value.trim() || "(no additional notes)")
      );
      window.location.href = "mailto:drjonathonross@gmail.com?subject=" + subject + "&body=" + body;
      if (formNote) formNote.hidden = false;
    });
  }

  function labelFor(value) {
    if (!value) return "";
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadExercises() {
    return fetch("exercises.json").then(function (response) {
      if (!response.ok) throw new Error("Could not load exercises");
      return response.json();
    });
  }

  const libraryGrid = document.getElementById("exercise-grid");
  if (libraryGrid) {
    const searchInput = document.getElementById("exercise-search");
    const statusEl = document.getElementById("library-status");
    const state = { region: "all", equipment: "all", query: "" };
    let exercises = [];

    function matches(exercise) {
      const query = state.query.trim().toLowerCase();
      const text = (
        exercise.name + " " +
        exercise.description + " " +
        exercise.bodyRegion + " " +
        exercise.equipment
      ).toLowerCase();
      const regionOk = state.region === "all" || exercise.bodyRegion === state.region;
      const equipmentOk = state.equipment === "all" || exercise.equipment === state.equipment;
      const queryOk = !query || text.indexOf(query) !== -1;
      return regionOk && equipmentOk && queryOk;
    }

    function renderLibrary() {
      const visible = exercises.filter(matches);
      libraryGrid.innerHTML = "";
      if (!visible.length) {
        statusEl.textContent = "No exercises match those filters.";
        return;
      }
      statusEl.textContent = visible.length + (visible.length === 1 ? " exercise" : " exercises");
      visible.forEach(function (exercise) {
        const card = document.createElement("a");
        card.className = "exercise-card";
        card.href = "exercise.html?id=" + encodeURIComponent(exercise.id);
        const thumb = exercise.thumbnail
          ? '<img class="exercise-thumb" src="' + escapeHtml(exercise.thumbnail) + '" alt="">'
          : '<div class="exercise-thumb-fallback">No approved thumbnail yet</div>';
        card.innerHTML =
          thumb +
          '<p class="exercise-meta"><span>' + escapeHtml(labelFor(exercise.bodyRegion)) + "</span><span>" +
          (exercise.equipment === "none" ? "No equipment" : escapeHtml(labelFor(exercise.equipment))) +
          "</span></p>" +
          "<h3>" + escapeHtml(exercise.name) + "</h3>" +
          "<p>" + escapeHtml(exercise.description) + "</p>";
        libraryGrid.appendChild(card);
      });
    }

    document.querySelectorAll(".filter-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        const group = chip.getAttribute("data-filter");
        const value = chip.getAttribute("data-value");
        state[group] = value;
        document.querySelectorAll('.filter-chip[data-filter="' + group + '"]').forEach(function (item) {
          const active = item === chip;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        renderLibrary();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.query = searchInput.value;
        renderLibrary();
      });
    }

    loadExercises()
      .then(function (data) {
        exercises = data.exercises || [];
        renderLibrary();
      })
      .catch(function () {
        statusEl.textContent = "The exercise list could not be loaded.";
      });
  }

  const exercisePage = document.getElementById("exercise-page");
  if (exercisePage) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const missing = document.getElementById("exercise-missing");
    const content = document.getElementById("exercise-content");

    loadExercises()
      .then(function (data) {
        const exercise = (data.exercises || []).find(function (item) { return item.id === id; });
        if (!exercise) {
          missing.hidden = false;
          return;
        }
        document.title = exercise.name + " | Dr. Jonathon Ross";
        document.getElementById("exercise-name").textContent = exercise.name;
        document.getElementById("exercise-description").textContent = exercise.description;
        document.getElementById("exercise-purpose").textContent = exercise.purpose;
        document.getElementById("exercise-equipment").textContent =
          exercise.equipment === "none" ? "None" : labelFor(exercise.equipment);
        document.getElementById("exercise-start").textContent = exercise.startingPosition;
        const cues = document.getElementById("exercise-cues");
        (exercise.cues || []).forEach(function (cue) {
          const item = document.createElement("li");
          item.textContent = cue;
          cues.appendChild(item);
        });
        if (exercise.videoUrl) {
          document.getElementById("exercise-demo").innerHTML =
            '<iframe src="' + escapeHtml(exercise.videoUrl) + '" title="' + escapeHtml(exercise.name) + ' demo" allowfullscreen loading="lazy"></iframe>';
        }
        content.hidden = false;
      })
      .catch(function () {
        missing.hidden = false;
      });
  }
})();
