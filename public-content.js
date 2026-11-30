(function () {
  "use strict";

  const app = window.SupabaseApp;
  let stopWatching = null;
  let galleryControlsBound = false;
  const galleryImageFiles = [
    "Dance1.jpg", "Dance2.jpg", "Dance4.jpg", "Dance5.jpg", "Dance6.jpg", "Dance7.jpg",
    "Founder2.jpg",
    "acrobatics1.jpg", "acrobatics2.jpg", "acrobatics3.jpg", "acrobatics4.jpg", "acrobatics5.jpg",
    "acrobatics6.jpg", "acrobatics7.jpg", "acrobatics8.jpg", "acrobatics9.jpg", "acrobatics10.jpg", "acrobatics11.jpg",
    "art1.jpg", "art2.jpg", "art3.jpg", "art4.jpg", "art5.jpg", "art6.jpg", "art7.jpg", "art8.jpg", "art9.jpg", "art10.jpg",
    "band3.jpg", "band4.jpg", "band5.jpg", "band6.jpg", "band7.jpg", "band8.jpg", "band9.jpg", "band10.jpg",
    "dance3.jpg", "dance8.jpg", "dance9.jpg", "dance10.jpg", "dance11.jpg",
    "donation1.jpg", "gallery.jpg",
    "our-story3.jpg", "our-story4.jpg", "our-story5.jpg", "our-story6.jpg", "our-story7.jpg", "our-story8.jpg",
    "our-story9.jpg", "our-story10.jpg", "our-story11.jpg", "our-story12.jpg", "our-story13.jpg", "our-story14.jpg", "our-story15.jpg",
    "school1.jpg", "school2.jpg", "school3.jpg",
    "scouting1.jpg", "scouting2.jpg", "scouting3.jpg", "scouting5.jpg", "scouting7.jpg", "scouting8.jpg", "scouting9.jpg",
    "scouts-camp-2026-poster.jpg"
  ];
  const localGalleryMedia = [
    { file: "assets/gallery/national-cleaning-day/cleaning-01.jpg", type: "image", category: "cleaning" },
    { file: "assets/gallery/national-cleaning-day/cleaning-02.jpg", type: "image", category: "cleaning" },
    { file: "assets/gallery/national-cleaning-day/cleaning-11.jpg", type: "image", category: "cleaning" },
    { file: "assets/gallery/national-cleaning-day/cleaning-01.mp4", poster: "assets/gallery/national-cleaning-day/cleaning-01.jpg", type: "video", category: "cleaning" },
    { file: "assets/gallery/national-cleaning-day/community2.mp4", poster: "assets/gallery/national-cleaning-day/community3.jpg", type: "video", category: "community" },
    { file: "assets/gallery/national-cleaning-day/community3.mp4", poster: "assets/gallery/national-cleaning-day/community4.jpg", type: "video", category: "community" },
    { file: "assets/gallery/national-cleaning-day/community4.mp4", poster: "assets/gallery/national-cleaning-day/community5.jpg", type: "video", category: "community" },
    { file: "assets/bandtraining.mp4", poster: "assets/band.jpg", type: "video", category: "band", label: "Band training" },
    { file: "assets/gallery/national-cleaning-day/community3.jpg", type: "image", category: "community" },
    { file: "assets/gallery/national-cleaning-day/community4.jpg", type: "image", category: "community" },
    { file: "assets/gallery/national-cleaning-day/community5.jpg", type: "image", category: "community" },
    { file: "assets/gallery/national-cleaning-day/community6.jpg", type: "image", category: "community" },
    { file: "assets/gallery/national-cleaning-day/community7.jpg", type: "image", category: "community" },
    { file: "assets/gallery/national-cleaning-day/community8.jpg", type: "image", category: "community" },
    { file: "assets/gallery/national-cleaning-day/community9.jpg", type: "image", category: "community" },
    { file: "assets/gallery/national-cleaning-day/community10.jpg", type: "image", category: "community" },
    { file: "assets/gallery/national-cleaning-day/community12.jpg", type: "image", category: "community" },
    { file: "assets/gallery/national-cleaning-day/community13.jpg", type: "image", category: "community" },
    { file: "assets/gallery/national-cleaning-day/community14.jpg", type: "image", category: "community" }
  ];

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = String(text);
    return element;
  }

  function setStatus(element, message, isError) {
    if (!element) return;
    element.textContent = message || "";
    element.classList.toggle("error", Boolean(isError));
  }

  function safeHttpUrl(value) {
    if (!value) return null;
    try {
      const url = new URL(value, window.location.href);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch (error) {
      return null;
    }
  }

  function safeLink(value) {
    if (!value) return null;
    try {
      const url = new URL(value, window.location.href);
      return ["https:", "http:", "mailto:", "tel:"].indexOf(url.protocol) !== -1 ? url.href : null;
    } catch (error) {
      return null;
    }
  }

  function matchGalleryCategory(value) {
    const name = String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ");
    if (/\bcleaning\b/.test(name)) return "cleaning";
    if (/\bdance\d*\b/.test(name)) return "dance";
    if (/\bacrobatics?\d*\b/.test(name)) return "acrobatics";
    if (/\bart\d*\b/.test(name)) return "art";
    if (/\bband\d*\b|\bbrass\b/.test(name)) return "band";
    if (/\bschool\d*\b|\beducation\b/.test(name)) return "school";
    if (/\bscout(?:s|ing)?\d*\b/.test(name)) return "scouting";
    if (/\bcommunity\b/.test(name)) return "community";
    return null;
  }

  function getGalleryCategory(file) {
    return matchGalleryCategory(file) || "community";
  }

  function getProgrammeGalleryCategory(programme) {
    return matchGalleryCategory((programme.slug || "") + " " + (programme.title || "")) ||
      (/^[a-z0-9-]+$/.test(programme.slug || "") ? programme.slug : "community");
  }

  function getGalleryCategoryLabel(category) {
    const labels = {
      cleaning: "National Cleaning Day",
      dance: "Dance",
      acrobatics: "Acrobatics",
      art: "Art",
      band: "Brass Band",
      school: "Education",
      scouting: "Scouting",
      community: "Community"
    };
    return labels[category] || category.replace(/-/g, " ").replace(/\b\w/g, function (letter) {
      return letter.toUpperCase();
    });
  }

  function getGalleryFileLabel(file) {
    const name = file.split("/").pop().replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
    return name.replace(/\b\w/g, function (letter) {
      return letter.toUpperCase();
    });
  }

  function makeGalleryCard(media) {
    const type = media.media_type || media.type;
    const isImage = type === "image" || type === "photo";
    const url = media.file_url || media.file;
    const category = media.category || "community";
    const caption = media.caption || media.title || getGalleryFileLabel(url);
    const card = make("button", "gallery-item");
    card.type = "button";
    card.dataset.type = isImage ? "photo" : "video";
    card.dataset.category = category;
    card.dataset.caption = caption;
    card.setAttribute("aria-label", (isImage ? "View photo: " : "Play video: ") + caption);

    if (isImage) {
      const image = make("img", "");
      image.src = url;
      image.alt = caption;
      image.loading = "lazy";
      image.decoding = "async";
      card.append(image);
    } else {
      const video = make("video", "");
      video.muted = true;
      video.playsInline = true;
      video.preload = "none";
      if (media.poster) video.poster = media.poster;
      const source = make("source", "");
      source.src = url;
      source.type = /\.webm(?:$|[?#])/i.test(url) ? "video/webm" : "video/mp4";
      video.append(source);
      card.append(video);
      const indicator = make("span", "video-play-indicator", "▶");
      indicator.setAttribute("aria-hidden", "true");
      card.append(indicator);
    }

    card.append(make("span", "media-tag", media.label || getGalleryCategoryLabel(category)));
    return card;
  }

  function appendCover(card, urlValue, alt) {
    const url = safeHttpUrl(urlValue);
    if (!url) return;
    const image = make("img", "public-card-image");
    image.src = url;
    image.alt = alt || "";
    image.loading = "lazy";
    image.decoding = "async";
    card.append(image);
  }

  async function load(table, status, render) {
    if (!app || !app.configured) {
      setStatus(status, "Supabase is not configured.", true);
      return;
    }
    setStatus(status, "Loading live " + table.replace(/_/g, " ") + "…", false);
    try {
      const records = await app.listPublicRecords(table);
      render(records);
      setStatus(status, records.length ? "" : "No published " + table.replace(/_/g, " ") + " yet.", false);
    } catch (error) {
      setStatus(status, "Could not load live " + table.replace(/_/g, " ") + ": " + error.message, true);
    }
  }

  function applyHomepageRecord(record) {
    const section = Array.from(document.querySelectorAll("[data-homepage-section]")).find(function (element) {
      return element.dataset.homepageSection === record.section_key;
    });
    if (!section) return;
    ["title", "subtitle", "body", "cta_text"].forEach(function (field) {
      if (record[field] == null) return;
      const target = section.querySelector('[data-homepage-field="' + field + '"]');
      if (target) target.textContent = record[field];
    });
    if (record.cta_link) {
      const link = safeLink(record.cta_link);
      const target = section.querySelector("[data-homepage-cta]");
      if (target && link) target.href = link;
    }
    if (record.media_url) {
      const url = safeHttpUrl(record.media_url);
      const target = section.querySelector("[data-homepage-media]");
      if (target && url && target.tagName === "IMG") {
        target.src = url;
        target.alt = record.title || target.alt;
      } else if (target && url && target.tagName === "VIDEO") {
        if (/\.(mp4|webm)(?:$|[?#])/i.test(url)) {
          const source = target.querySelector("source");
          if (source) {
            source.src = url;
            target.hidden = false;
            target.load();
          }
        } else {
          target.hidden = true;
          section.style.backgroundImage = "linear-gradient(90deg, rgba(0,0,0,.82), rgba(0,0,0,.35)), url(\"" + url + "\")";
        }
      }
    }
  }

  async function loadHomepageContent() {
    if (!document.querySelector("[data-homepage-section]")) return;
    const status = document.getElementById("public-content-status");
    await load("homepage_content", status, function (records) {
      records.forEach(applyHomepageRecord);
    });
  }

  function renderProgrammeCards(records, container, compact) {
    if (!container) return;
    container.replaceChildren();
    records.forEach(function (record, index) {
      const slug = /^[a-z0-9-]+$/.test(record.slug || "") ? record.slug : "";
      const card = compact
        ? make("a", "programme-card")
        : make("article", "program-card");
      if (compact) {
        card.href = slug ? "program.html#" + slug : "program.html";
      } else if (slug) {
        card.id = slug;
      }
      appendCover(card, record.cover_image_url, record.title);
      const content = compact ? card : make("div", "program-card-content");
      if (compact) {
        content.append(make("h3", "", record.title));
        if (record.summary) content.append(make("p", "", record.summary));
      } else {
        content.append(make("span", "program-number", "PROGRAMME " + String(index + 1).padStart(2, "0")));
        content.append(make("h3", "", record.title));
        if (record.summary) content.append(make("p", "", record.summary));
        if (record.description) content.append(make("p", "", record.description));
      }
      if (!compact) card.append(content);
      container.append(card);
    });
  }

  async function loadProgrammes() {
    const containers = Array.from(document.querySelectorAll(".programme-grid, #public-programmes"));
    if (!containers.length) return;
    const status = document.getElementById("supabase-programmes-status") || document.getElementById("public-programmes-status");
    await load("programmes", status, function (records) {
      containers.forEach(function (container) {
        renderProgrammeCards(records, container, container.classList.contains("programme-grid"));
      });
    });
  }

  async function loadProjects() {
    const container = document.getElementById("public-projects");
    if (!container) return;
    const status = document.getElementById("public-projects-status");
    await load("projects", status, function (records) {
      container.replaceChildren();
      records.forEach(function (record) {
        const card = make("article", "public-content-card");
        appendCover(card, record.cover_image_url, record.title);
        card.append(make("h3", "", record.title));
        if (record.location) card.append(make("p", "public-card-meta", record.location));
        if (record.summary || record.description) card.append(make("p", "", record.summary || record.description));
        container.append(card);
      });
    });
  }

  function makeUpdateCard(record, isEvent) {
    const card = make("article", "public-content-card public-update-card");
    appendCover(card, record.cover_image_url, record.title);
    const date = isEvent ? record.event_date : record.published_at;
    card.append(make("p", "public-card-meta", isEvent ? "Event · " + (record.location || "Location not specified") : "News"));
    card.append(make("h3", "", record.title));
    if (date) card.append(make("time", "public-card-meta", new Date(date).toLocaleString()));
    const body = isEvent ? record.description : (record.excerpt || record.content);
    if (body) card.append(make("p", "", body));
    return card;
  }

  async function loadUpdates() {
    const container = document.getElementById("public-updates");
    if (!container) return;
    const status = document.getElementById("public-updates-status");
    setStatus(status, "Loading live news and events…", false);
    try {
      const results = await Promise.all([
        app.listPublicRecords("events", { limit: 6 }),
        app.listPublicRecords("news", { limit: 6 })
      ]);
      container.replaceChildren();
      results[0].forEach(function (record) { container.append(makeUpdateCard(record, true)); });
      results[1].forEach(function (record) { container.append(makeUpdateCard(record, false)); });
      setStatus(status, container.children.length ? "" : "No published news or upcoming events yet.", false);
    } catch (error) {
      setStatus(status, "Could not load live news and events: " + error.message, true);
    }
  }

  async function loadPeople() {
    const boardGrid = document.getElementById("public-board-grid");
    const testimonialGrid = document.getElementById("public-testimonials-grid");
    const requests = [];
    if (boardGrid) {
      requests.push(load("board_members", document.getElementById("public-board-status"), function (records) {
        boardGrid.replaceChildren();
        records.forEach(function (record) {
          const card = make("article", "member-card");
          appendCover(card, record.photo_url, record.full_name);
          const photo = card.querySelector(".public-card-image");
          if (photo) photo.classList.add("member-photo");
          card.append(make("h3", "", record.full_name));
          if (record.position) card.append(make("p", "", record.position));
          if (record.bio) card.append(make("p", "member-bio", record.bio));
          boardGrid.append(card);
        });
      }));
    }
    if (testimonialGrid) {
      requests.push(load("testimonials", document.getElementById("public-testimonials-status"), function (records) {
        testimonialGrid.replaceChildren();
        records.forEach(function (record) {
          const card = make("article", "public-content-card testimonial-card");
          appendCover(card, record.photo_url, record.author_name);
          card.append(make("blockquote", "", "“" + record.quote + "”"));
          card.append(make("h3", "", record.author_name));
          if (record.author_role) card.append(make("p", "public-card-meta", record.author_role));
          testimonialGrid.append(card);
        });
      }));
    }
    await Promise.all(requests);
  }

  async function loadMetrics() {
    const grid = document.getElementById("supabase-impact-metrics");
    if (!grid) return;
    const status = document.getElementById("supabase-impact-status");
    await load("impact_metrics", status, function (records) {
      grid.replaceChildren();
      records.forEach(function (record) {
        const card = make("article", "impact-card");
        const icon = make("span", "impact-icon", record.icon || "↗");
        icon.setAttribute("aria-hidden", "true");
        card.append(icon, make("h3", "", record.value), make("p", "", record.label));
        grid.append(card);
      });
    });
  }

  async function loadImpactGallery() {
    const grid = document.getElementById("public-impact-gallery");
    if (!grid) return;
    const status = document.getElementById("public-impact-gallery-status");
    await load("media_gallery", status, function (records) {
      const fragment = document.createDocumentFragment();
      records.slice(0, 8).forEach(function (record) {
        const mediaUrl = safeHttpUrl(record.file_url);
        if (!mediaUrl || !["image", "video"].includes(record.media_type)) {
          throw new Error("A published gallery record has an invalid media URL or type.");
        }
        const card = make("article", "public-content-card");
        if (record.media_type === "image") {
          const link = make("a", "");
          link.href = mediaUrl;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          appendCover(link, mediaUrl, record.caption || record.title);
          card.append(link);
        } else {
          const video = make("video", "public-card-image");
          video.controls = true;
          video.preload = "metadata";
          const source = make("source", "");
          source.src = mediaUrl;
          video.append(source);
          card.append(video);
        }
        card.append(make("h3", "", record.title));
        if (record.caption) card.append(make("p", "", record.caption));
        fragment.append(card);
      });
      grid.replaceChildren(fragment);
    });
  }

  async function loadGallery() {
    const grid = document.getElementById("supabase-gallery-grid");
    if (!grid) return;
    const status = document.getElementById("supabase-gallery-status");
    const filters = document.getElementById("supabase-gallery-filters");
    function render(records, programmes) {
      const programmesById = new Map(programmes.map(function (programme) {
        return [programme.id, programme];
      }));
      const fragment = document.createDocumentFragment();
      records.slice().sort(function (left, right) {
        return new Date(right.created_at).getTime() - new Date(left.created_at).getTime();
      }).forEach(function (record) {
        if (!record.file_url || !["image", "video"].includes(record.media_type)) {
          throw new Error("A gallery record is missing a supported media type or public file URL.");
        }
        const mediaUrl = safeHttpUrl(record.file_url);
        if (!mediaUrl) throw new Error("A gallery record has an invalid public media URL.");
        const programme = programmesById.get(record.programme_id);
        const category = programme
          ? getProgrammeGalleryCategory(programme)
          : matchGalleryCategory((record.title || "") + " " + (record.caption || "")) || "community";
        fragment.append(makeGalleryCard({
          file_url: mediaUrl,
          media_type: record.media_type,
          category: category,
          title: record.title,
          caption: record.caption,
          label: programme && programme.title ? programme.title : record.title
        }));
      });
      galleryImageFiles.forEach(function (file) {
        const category = getGalleryCategory(file);
        fragment.append(makeGalleryCard({
          file: "assets/gallery/" + file,
          type: "image",
          category: category,
          label: getGalleryCategoryLabel(category)
        }));
      });
      localGalleryMedia.forEach(function (media) {
        fragment.append(makeGalleryCard(Object.assign({
          label: getGalleryCategoryLabel(media.category)
        }, media)));
      });
      grid.replaceChildren(fragment);
      bindGalleryFilters(grid, filters, programmes);
      bindGalleryViewer(grid);
      document.dispatchEvent(new CustomEvent("public-gallery-updated"));
    }

    render([], []);
    if (!app || !app.configured) {
      setStatus(status, "Showing local gallery media. Supabase is not configured.", true);
      return;
    }
    setStatus(status, "Loading published Supabase media…", false);
    try {
      const results = await Promise.all([
        app.listPublicRecords("media_gallery"),
        app.listPublicRecords("programmes")
      ]);
      render(results[0], results[1]);
      setStatus(status, "", false);
    } catch (error) {
      setStatus(status, "Could not load live gallery media: " + error.message + ". Showing local gallery media.", true);
    }
  }

  function bindGalleryFilters(grid, filters, programmes) {
    if (!filters) return;
    const activeButton = filters.querySelector("[data-filter].active");
    let activeFilter = activeButton ? activeButton.dataset.filter : "all";
    filters.querySelectorAll("[data-programme-filter]").forEach(function (button) {
      button.remove();
    });
    programmes.forEach(function (programme) {
      if (!/^[a-z0-9-]+$/.test(programme.slug || "")) return;
      const category = getProgrammeGalleryCategory(programme);
      const exists = Array.from(filters.querySelectorAll("[data-filter]")).some(function (button) {
        return button.dataset.filter === category;
      });
      if (exists) return;
      const button = make("button", "filter-btn", programme.title || getGalleryCategoryLabel(programme.slug));
      button.type = "button";
      button.dataset.filter = category;
      button.dataset.programmeFilter = "true";
      button.setAttribute("aria-pressed", "false");
      filters.append(button);
    });
    const availableFilters = Array.from(filters.querySelectorAll("[data-filter]"));
    if (!availableFilters.some(function (button) { return button.dataset.filter === activeFilter; })) {
      activeFilter = "all";
    }
    availableFilters.forEach(function (button) {
      const active = button.dataset.filter === activeFilter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
      button.onclick = function () {
        activeFilter = button.dataset.filter;
        availableFilters.forEach(function (filterButton) {
          const selected = filterButton === button;
          filterButton.classList.toggle("active", selected);
          filterButton.setAttribute("aria-pressed", String(selected));
        });
        applyGalleryFilter(grid, activeFilter);
      };
    });
    applyGalleryFilter(grid, activeFilter);
  }

  function applyGalleryFilter(grid, filter) {
    grid.querySelectorAll(".gallery-item").forEach(function (item) {
      const show = filter === "all" ||
        filter === item.dataset.type ||
        filter === item.dataset.category;
      item.classList.toggle("hidden", !show);
    });
  }

  function bindGalleryViewer(grid) {
    if (galleryControlsBound) return;
    const viewer = document.getElementById("mediaViewer");
    const content = document.getElementById("viewerContent");
    const caption = document.getElementById("viewerCaption");
    const counter = document.getElementById("viewerCounter");
    const close = document.getElementById("closeViewer");
    const previous = document.getElementById("previousMedia");
    const next = document.getElementById("nextMedia");
    if (!viewer || !content || !caption || !counter || !close || !previous || !next) return;
    galleryControlsBound = true;
    let activeItem = null;
    let returnFocus = null;

    function visibleItems() {
      return Array.from(grid.querySelectorAll(".gallery-item")).filter(function (item) {
        return !item.classList.contains("hidden");
      });
    }

    function show(item, trigger) {
      const opening = !viewer.classList.contains("open");
      if (opening) returnFocus = trigger || item;
      const activeVideo = content.querySelector("video");
      if (activeVideo) {
        activeVideo.pause();
        activeVideo.removeAttribute("src");
        activeVideo.load();
      }
      content.replaceChildren();
      activeItem = item;
      const sourceImage = item.querySelector("img");
      const sourceVideo = item.querySelector("video source");
      if (sourceImage) {
        const image = make("img", "");
        image.src = sourceImage.src;
        image.alt = sourceImage.alt;
        content.append(image);
      } else if (sourceVideo) {
        const video = make("video", "");
        video.src = sourceVideo.src;
        video.controls = true;
        video.autoplay = true;
        video.muted = false;
        video.playsInline = true;
        content.append(video);
      }
      const items = visibleItems();
      const index = items.indexOf(item);
      previous.disabled = items.length < 2;
      next.disabled = items.length < 2;
      caption.textContent = item.dataset.caption || "Gallery media";
      counter.textContent = (index + 1) + " / " + items.length;
      viewer.classList.add("open");
      viewer.setAttribute("aria-hidden", "false");
      if (opening) close.focus();
    }

    function closeViewer() {
      const activeVideo = content.querySelector("video");
      if (activeVideo) {
        activeVideo.pause();
        activeVideo.removeAttribute("src");
        activeVideo.load();
      }
      viewer.classList.remove("open");
      viewer.setAttribute("aria-hidden", "true");
      content.replaceChildren();
      caption.textContent = "";
      counter.textContent = "";
      activeItem = null;
      if (returnFocus && returnFocus.isConnected) returnFocus.focus();
      returnFocus = null;
    }

    function showAdjacent(direction) {
      const items = visibleItems();
      if (items.length < 2) return;
      const index = items.indexOf(activeItem);
      show(items[(index + direction + items.length) % items.length]);
    }

    grid.addEventListener("click", function (event) {
      const item = event.target.closest(".gallery-item");
      if (item && grid.contains(item)) show(item, item);
    });
    previous.addEventListener("click", function () { showAdjacent(-1); });
    next.addEventListener("click", function () { showAdjacent(1); });
    close.addEventListener("click", closeViewer);
    viewer.addEventListener("click", function (event) {
      if (event.target === viewer) closeViewer();
    });
    document.addEventListener("keydown", function (event) {
      if (!viewer.classList.contains("open")) return;
      if (event.key === "Escape") closeViewer();
      else if (event.key === "ArrowLeft" && !(event.target instanceof HTMLVideoElement)) showAdjacent(-1);
      else if (event.key === "ArrowRight" && !(event.target instanceof HTMLVideoElement)) showAdjacent(1);
      else if (event.key === "Tab") {
        const focusable = Array.from(viewer.querySelectorAll("button:not(:disabled), video[controls]"));
        if (!focusable.length) {
          event.preventDefault();
          close.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !viewer.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !viewer.contains(document.activeElement))) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  function refreshTasks() {
    return Promise.all([
      loadHomepageContent(),
      loadProgrammes(),
      loadProjects(),
      loadUpdates(),
      loadPeople(),
      loadMetrics(),
      loadImpactGallery(),
      loadGallery()
    ]);
  }

  function startRealtime() {
    if (!app || !app.configured || !app.watchTables) return;
    const watched = [];
    if (document.querySelector("[data-homepage-section]")) watched.push("homepage_content");
    if (document.querySelector(".programme-grid, #public-programmes")) watched.push("programmes");
    if (document.getElementById("public-projects")) watched.push("projects");
    if (document.getElementById("public-updates")) watched.push("events", "news");
    if (document.getElementById("public-board-grid")) watched.push("board_members");
    if (document.getElementById("public-testimonials-grid")) watched.push("testimonials");
    if (document.getElementById("supabase-impact-metrics")) watched.push("impact_metrics");
    if (document.getElementById("supabase-gallery-grid") || document.getElementById("public-impact-gallery")) watched.push("media_gallery");
    if (document.getElementById("supabase-gallery-grid")) watched.push("programmes");
    if (!watched.length) return;
    try {
      stopWatching = app.watchTables(watched, refreshTasks, function (status, error) {
        if ((status === "CHANNEL_ERROR" || status === "TIMED_OUT") && error) {
          const pageStatus = document.getElementById("public-content-status");
          setStatus(pageStatus, "Live refresh is unavailable: " + error.message + ". Reload the page to fetch current content.", true);
        }
      });
    } catch (error) {
      const pageStatus = document.getElementById("public-content-status");
      setStatus(pageStatus, "Live refresh could not start: " + error.message, true);
    }
    window.addEventListener("beforeunload", function () {
      if (stopWatching) stopWatching();
    }, { once: true });
  }

  refreshTasks().then(startRealtime);
  window.addEventListener("focus", refreshTasks);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) refreshTasks();
  });
}());
