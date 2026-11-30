(function () {
  "use strict";

  const app = window.SupabaseApp;
  const modules = {
    programmes: {
      label: "Programmes",
      description: "Manage programme records and publish approved content to the public site.",
      fields: [
        { name: "title", label: "Title", required: true },
        { name: "slug", label: "Slug", required: true },
        { name: "summary", label: "Summary", type: "textarea" },
        { name: "description", label: "Description", type: "textarea" },
        { name: "cover_image_url", label: "Cover image", type: "file", image: true },
        { name: "status", label: "Status", type: "select", options: ["draft", "published", "archived"], required: true, defaultValue: "draft" }
      ],
      columns: [["title", "Title"], ["slug", "Slug"], ["status", "Status"], ["cover_image_url", "Cover"]]
    },
    projects: {
      label: "Projects",
      description: "Manage projects and publish approved records to the public site.",
      fields: [
        { name: "title", label: "Title", required: true },
        { name: "slug", label: "Slug", required: true },
        { name: "summary", label: "Summary", type: "textarea" },
        { name: "description", label: "Description", type: "textarea" },
        { name: "location", label: "Location" },
        { name: "cover_image_url", label: "Cover image", type: "file", image: true },
        { name: "status", label: "Status", type: "select", options: ["draft", "published", "archived"], required: true, defaultValue: "draft" }
      ],
      columns: [["title", "Title"], ["location", "Location"], ["status", "Status"], ["cover_image_url", "Cover"]]
    },
    events: {
      label: "Events",
      description: "Manage event schedules and publish upcoming events to the public site.",
      fields: [
        { name: "title", label: "Title", required: true },
        { name: "description", label: "Description", type: "textarea" },
        { name: "event_date", label: "Event date and time", type: "datetime-local", required: true },
        { name: "location", label: "Location" },
        { name: "cover_image_url", label: "Cover image", type: "file", image: true },
        { name: "status", label: "Status", type: "select", options: ["draft", "published", "cancelled"], required: true, defaultValue: "draft" }
      ],
      columns: [["title", "Title"], ["event_date", "Date"], ["location", "Location"], ["status", "Status"], ["cover_image_url", "Cover"]]
    },
    donations: {
      label: "Donations",
      description: "Record and review donor history. Donor names, emails, and donation records are admin-only.",
      fields: [
        { name: "donor_name", label: "Donor name", required: true },
        { name: "donor_email", label: "Donor email", type: "email" },
        { name: "amount", label: "Amount", type: "number", min: "0", step: "0.01", required: true },
        { name: "currency", label: "Currency", required: true, defaultValue: "UGX" },
        { name: "purpose", label: "Purpose" },
        { name: "payment_method", label: "Payment method / donation type" },
        { name: "donation_date", label: "Donation date and time", type: "datetime-local", required: true },
        { name: "notes", label: "Notes", type: "textarea" }
      ],
      columns: [["donation_date", "Date"], ["donor_name", "Donor"], ["donor_email", "Email"], ["amount", "Amount"], ["currency", "Currency"], ["purpose", "Purpose"], ["payment_method", "Type"]]
    },
    members: {
      label: "Members",
      description: "Manage member profiles. Contact details remain restricted to signed-in administrators.",
      fields: [
        { name: "full_name", label: "Full name", required: true },
        { name: "role", label: "Role / programme" },
        { name: "email", label: "Email", type: "email" },
        { name: "phone", label: "Phone" },
        { name: "photo_url", label: "Profile photo", type: "file", image: true },
        { name: "status", label: "Status", type: "select", options: ["active", "pending", "on_hold", "inactive"], required: true },
        { name: "joined_at", label: "Joined date", type: "date" }
      ],
      columns: [["full_name", "Name"], ["role", "Role / programme"], ["email", "Email"], ["phone", "Phone"], ["status", "Status"], ["photo_url", "Photo"]]
    },
    board_members: {
      label: "Board members",
      description: "Manage public board profiles and their display order.",
      fields: [
        { name: "full_name", label: "Full name", required: true },
        { name: "position", label: "Position" },
        { name: "bio", label: "Biography", type: "textarea" },
        { name: "photo_url", label: "Profile photo", type: "file", image: true },
        { name: "display_order", label: "Display order", type: "number", min: "0", step: "1", required: true, defaultValue: "0" }
      ],
      columns: [["full_name", "Name"], ["position", "Position"], ["display_order", "Order"], ["photo_url", "Photo"]]
    },
    testimonials: {
      label: "Testimonials",
      description: "Manage testimonials. Only publish stories for which the organisation has appropriate consent.",
      fields: [
        { name: "author_name", label: "Author name", required: true },
        { name: "author_role", label: "Author role" },
        { name: "quote", label: "Quote", type: "textarea", required: true },
        { name: "photo_url", label: "Photo", type: "file", image: true },
        { name: "display_order", label: "Display order", type: "number", min: "0", step: "1", required: true, defaultValue: "0" }
      ],
      columns: [["author_name", "Author"], ["author_role", "Role"], ["quote", "Quote"], ["display_order", "Order"], ["photo_url", "Photo"]]
    },
    news: {
      label: "News",
      description: "Manage news. Leave publication time blank to save a draft; set it to publish the story.",
      fields: [
        { name: "title", label: "Title", required: true },
        { name: "slug", label: "Slug", required: true },
        { name: "excerpt", label: "Excerpt", type: "textarea" },
        { name: "content", label: "Content", type: "textarea" },
        { name: "cover_image_url", label: "Cover image", type: "file", image: true },
        { name: "published_at", label: "Publish date and time", type: "datetime-local" }
      ],
      columns: [["title", "Title"], ["slug", "Slug"], ["published_at", "Published"], ["cover_image_url", "Cover"]]
    },
    media_gallery: {
      label: "Media gallery",
      description: "Published media is publicly accessible immediately. Verify consent and release approval before saving.",
      fields: [
        { name: "title", label: "Title", required: true },
        { name: "caption", label: "Caption", type: "textarea" },
        { name: "media_type", label: "Media type", type: "select", options: ["image", "video"], required: true },
        { name: "programme_id", label: "Programme", type: "programme" },
        { name: "file_url", label: "Image or video file", type: "file", media: true }
      ],
      columns: [["title", "Title"], ["media_type", "Type"], ["caption", "Caption"], ["programme_id", "Programme"], ["file_url", "Media"]]
    },
    impact_metrics: {
      label: "Impact statistics",
      description: "Manage verified public impact values and display order.",
      fields: [
        { name: "label", label: "Label", required: true },
        { name: "value", label: "Value", required: true },
        { name: "icon", label: "Icon / symbol" },
        { name: "display_order", label: "Display order", type: "number", min: "0", step: "1", required: true, defaultValue: "0" }
      ],
      columns: [["label", "Label"], ["value", "Value"], ["icon", "Icon"], ["display_order", "Order"]]
    },
    homepage_content: {
      label: "Homepage sections",
      description: "Save a section by its key. Public homepage content updates automatically when a key is used on the page.",
      fields: [
        { name: "section_key", label: "Section key", required: true },
        { name: "title", label: "Title" },
        { name: "subtitle", label: "Subtitle" },
        { name: "body", label: "Body", type: "textarea" },
        { name: "cta_text", label: "Button text" },
        { name: "cta_link", label: "Button link" },
        { name: "media_url", label: "Section image", type: "file", image: true }
      ],
      columns: [["section_key", "Section"], ["title", "Title"], ["subtitle", "Subtitle"], ["updated_at", "Updated"], ["media_url", "Image"]]
    }
  };
  const tableNames = Object.keys(modules);
  const navigation = document.getElementById("admin-navigation");
  const modulePages = document.getElementById("module-pages");
  const dialog = document.getElementById("record-dialog");
  const recordForm = document.getElementById("record-form");
  const toast = document.getElementById("admin-toast");
  const dashboardStatus = document.getElementById("dashboard-status");
  const activityStatus = document.getElementById("activity-status");
  const activityList = document.getElementById("recent-activity");
  const recordsByModule = new Map();
  const elementByModule = new Map();
  let currentModule = null;
  let currentUser = null;
  let realtimeCleanup = null;
  let toastTimer;

  function make(tag, attributes, text) {
    const element = document.createElement(tag);
    Object.keys(attributes || {}).forEach(function (key) {
      if (key === "className") element.className = attributes[key];
      else if (key === "text") element.textContent = attributes[key];
      else element.setAttribute(key, attributes[key]);
    });
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.hidden = true; }, 5000);
  }

  function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
  }

  function localDateTime(value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  }

  function slugify(value) {
    return String(value || "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function buildPages() {
    navigation.append(make("a", { className: "nav-link", href: "#dashboard", "data-page": "dashboard" }, "Dashboard"));
    Object.keys(modules).forEach(function (table) {
      const config = modules[table];
      const nav = make("a", { className: "nav-link", href: "#" + table, "data-page": table }, config.label);
      navigation.append(nav);

      const page = make("section", { className: "page", id: table, "aria-labelledby": table + "-title" });
      const heading = make("div", { className: "page-heading" });
      const titleWrap = document.createElement("div");
      titleWrap.append(
        make("p", { className: "eyebrow" }, config.label),
        make("h1", { id: table + "-title" }, config.label),
        make("p", { className: "muted" }, config.description)
      );
      const addButton = make("button", { className: "button", type: "button", "data-create": table }, "＋ Add " + singular(config.label));
      heading.append(titleWrap, addButton);
      const status = make("p", { className: "status", id: table + "-status", role: "status" }, "Loading " + config.label.toLowerCase() + "…");
      const form = make("form", { className: "record-form", id: table + "-form", hidden: "" });
      const search = make("input", { className: "field search", type: "search", placeholder: "Search " + config.label.toLowerCase(), "aria-label": "Search " + config.label.toLowerCase(), "data-search": table });
      const tableWrap = make("div", { className: "table-wrap" });
      const tableElement = document.createElement("table");
      const thead = document.createElement("thead");
      const headerRow = document.createElement("tr");
      config.columns.forEach(function (column) { headerRow.append(make("th", {}, column[1])); });
      headerRow.append(make("th", {}, "Actions"));
      thead.append(headerRow);
      const tbody = make("tbody", { id: table + "-rows" });
      tableElement.append(thead, tbody);
      tableWrap.append(tableElement);
      const empty = make("p", { className: "empty-state", id: table + "-empty", hidden: "" }, "No records found.");
      page.append(heading, form, search, status, tableWrap, empty);
      modulePages.append(page);
      elementByModule.set(table, { page: page, form: form, status: status, rows: tbody, empty: empty, search: search });
    });

    navigation.append(make("a", { className: "nav-link", href: "#reports", "data-page": "reports" }, "Reports"));
    navigation.append(make("a", { className: "nav-link", href: "#documentation", "data-page": "documentation" }, "Documents"));

    const reports = make("section", { className: "page", id: "reports", "aria-labelledby": "reports-title" });
    const reportHeading = make("div", { className: "page-heading" });
    const reportTitle = document.createElement("div");
    reportTitle.append(make("p", { className: "eyebrow" }, "Live Supabase data"), make("h1", { id: "reports-title" }, "Reports"), make("p", { className: "muted" }, "Current totals and records available from the supplied tables."));
    reportHeading.append(reportTitle, make("button", { className: "button secondary", type: "button", id: "export-donations" }, "Export donation CSV"));
    reports.append(reportHeading);
    reports.append(make("p", { className: "notice" }, "Attendance reporting is unavailable because the supplied schema contains no attendance table or attendance fields."));
    reports.append(make("p", { className: "status", id: "reports-status", role: "status" }, "Loading report data…"));
    reports.append(make("div", { className: "stats", id: "report-stats" }));
    reports.append(make("div", { className: "table-wrap", id: "report-summary" }));
    modulePages.append(reports);

    const documents = make("section", { className: "page", id: "documentation", "aria-labelledby": "documents-title" });
    const docHeading = document.createElement("div");
    docHeading.className = "page-heading";
    const docTitle = document.createElement("div");
    docTitle.append(make("p", { className: "eyebrow" }, "Private Supabase Storage"), make("h1", { id: "documents-title" }, "Documents"), make("p", { className: "muted" }, "Upload and manage private files. Downloads use short-lived signed links."));
    docHeading.append(docTitle);
    const docForm = make("form", { className: "toolbar", id: "document-form" });
    const docFileLabel = make("label", { className: "button secondary", for: "document-file" }, "Choose document");
    docForm.append(docFileLabel, make("input", { id: "document-file", type: "file", hidden: "", required: "" }), make("span", { id: "document-name", className: "muted" }, "No document selected"), make("button", { className: "button", type: "submit" }, "Upload privately"));
    documents.append(docHeading, docForm, make("p", { className: "status", id: "documents-status", role: "status" }, "Loading documents…"), make("div", { className: "panel", id: "document-list" }));
    modulePages.append(documents);
  }

  function singular(value) {
    const names = {
      programmes: "programme", projects: "project", events: "event", donations: "donation",
      members: "member", board_members: "board member", testimonials: "testimonial",
      news: "news story", media_gallery: "media item", impact_metrics: "statistic",
      homepage_content: "homepage section"
    };
    return names[value] || value;
  }

  function activatePage(id) {
    const target = document.getElementById(id) || document.getElementById("dashboard");
    document.querySelectorAll(".page").forEach(function (page) {
      page.classList.toggle("active", page === target);
    });
    document.querySelectorAll(".nav-link").forEach(function (link) {
      if (link.dataset.page === target.id) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    document.getElementById("breadcrumb").textContent = target.querySelector("h1").textContent;
    if (target.id === "reports") loadReports();
    if (target.id === "documentation") loadDocuments();
  }

  function renderCell(value, column) {
    if (column === "cover_image_url" || column === "photo_url" || column === "file_url" || column === "media_url") {
      if (!value) return "—";
      const url = document.createElement("a");
      url.href = value;
      url.target = "_blank";
      url.rel = "noopener noreferrer";
      url.textContent = "Open";
      const image = document.createElement("img");
      image.src = value;
      image.alt = "";
      image.loading = "lazy";
      url.prepend(image);
      return url;
    }
    if (column === "event_date" || column === "donation_date" || column === "joined_at" || column === "published_at" || column === "updated_at") {
      return formatDate(value);
    }
    if (column === "amount") return Number(value || 0).toLocaleString();
    if (column === "programme_id" && value) {
      const programme = (recordsByModule.get("programmes") || []).find(function (record) { return record.id === value; });
      return programme ? programme.title : value;
    }
    return value == null || value === "" ? "—" : String(value);
  }

  function renderModule(table) {
    const config = modules[table];
    const elements = elementByModule.get(table);
    const query = elements.search.value.trim().toLowerCase();
    const records = (recordsByModule.get(table) || []).filter(function (record) {
      return !query || config.columns.some(function (column) {
        return String(record[column[0]] == null ? "" : record[column[0]]).toLowerCase().includes(query);
      });
    });
    elements.rows.replaceChildren();
    records.forEach(function (record) {
      const row = document.createElement("tr");
      config.columns.forEach(function (column) {
        const cell = document.createElement("td");
        const content = renderCell(record[column[0]], column[0]);
        if (content instanceof Node) cell.append(content);
        else cell.textContent = content;
        row.append(cell);
      });
      const actions = document.createElement("td");
      const actionWrap = make("div", { className: "row-actions" });
      const edit = make("button", { className: "button secondary", type: "button", "data-edit": table, "data-id": record.id || record.section_key }, "Edit");
      const remove = make("button", { className: "button danger", type: "button", "data-delete": table, "data-id": record.id || record.section_key }, "Delete");
      actionWrap.append(edit, remove);
      actions.append(actionWrap);
      row.append(actions);
      elements.rows.append(row);
    });
    elements.empty.hidden = records.length > 0;
  }

  function showModuleStatus(table, message, isError) {
    const status = elementByModule.get(table).status;
    status.textContent = message || "";
    status.classList.toggle("error", Boolean(isError));
  }

  async function loadModule(table) {
    const elements = elementByModule.get(table);
    showModuleStatus(table, "Loading " + modules[table].label.toLowerCase() + "…", false);
    try {
      const records = await app.listRecords(table);
      recordsByModule.set(table, records);
      renderModule(table);
      showModuleStatus(table, records.length ? records.length + " record(s)." : "No records found.", false);
      return records;
    } catch (error) {
      showModuleStatus(table, "Could not load " + modules[table].label.toLowerCase() + ": " + error.message, true);
      throw error;
    }
  }

  function appendFormField(form, field, value, row) {
    const label = document.createElement("label");
    label.textContent = field.label;
    let input;
    if (field.type === "textarea") {
      input = make("textarea", { className: "field", name: field.name });
    } else if (field.type === "select" || field.type === "programme") {
      input = make("select", { className: "field", name: field.name });
      const placeholder = make("option", { value: "" }, field.type === "programme" ? "No programme" : "Choose…");
      input.append(placeholder);
      const options = field.type === "programme"
        ? (recordsByModule.get("programmes") || []).map(function (record) { return { value: record.id, label: record.title }; })
        : field.options.map(function (option) { return { value: option, label: option }; });
      options.forEach(function (option) {
        input.append(make("option", { value: option.value }, option.label));
      });
    } else if (field.type === "file") {
      input = make("input", {
        className: "field",
        name: "upload:" + field.name,
        type: "file",
        accept: field.media ? "image/jpeg,image/png,image/webp,video/mp4,video/webm" : "image/jpeg,image/png,image/webp"
      });
      if (value) {
        const current = make("span", { className: "muted" }, "Current file: ");
        const link = make("a", { href: value, target: "_blank", rel: "noopener noreferrer" }, "Open current file");
        current.append(link);
        label.append(current);
      }
    } else {
      input = make("input", { className: "field", name: field.name, type: field.type || "text" });
    }
    if (field.type !== "file") input.name = field.name;
    if (field.required && (field.type !== "file" || !value) && !(field.name === "slug" && !value)) input.required = true;
    if (field.min !== undefined) input.min = field.min;
    if (field.step !== undefined) input.step = field.step;
    if (field.type === "file") {
      input.dataset.assetColumn = field.name;
      input.dataset.media = String(Boolean(field.media));
    } else if (field.type === "datetime-local") {
      input.value = localDateTime(value);
    } else if (field.type === "date") {
      input.value = value ? String(value).slice(0, 10) : "";
    } else {
      input.value = value == null ? (field.defaultValue || "") : String(value);
    }
    if (row && field.name === "section_key" && row.section_key) input.readOnly = true;
    if (field.type === "textarea") input.value = value || "";
    label.append(input);
    form.append(label);
  }

  function openRecordForm(table, record) {
    currentModule = table;
    const config = modules[table];
    recordForm.replaceChildren();
    recordForm.dataset.table = table;
    recordForm.dataset.id = record ? (record.id || record.section_key) : "";
    document.getElementById("record-dialog-title").textContent = (record ? "Edit " : "Add ") + singular(table);
    document.getElementById("record-dialog-description").textContent = config.description;
    config.fields.forEach(function (field) {
      appendFormField(recordForm, field, record && record[field.name], record);
    });
    if (table === "media_gallery") {
      const note = make("p", { className: "notice full" }, "Saving this item makes its media public immediately. Files over 6 MiB upload resumably. Ensure the media bucket exists and the Supabase global upload limit is at least 50 MB; your plan may limit larger files.");
      recordForm.append(note);
    }
    const actions = make("div", { className: "dialog-actions full" });
    actions.append(
      make("button", { className: "button secondary", type: "button", "data-close-record": "" }, "Cancel"),
      make("button", { className: "button", type: "submit" }, record ? "Save changes" : "Create record")
    );
    recordForm.append(actions);
    dialog.showModal();
  }

  function fieldValue(input) {
    if (input.type === "file") return undefined;
    if (input.value === "") return null;
    if (input.type === "number") return Number(input.value);
    if (input.type === "datetime-local") return new Date(input.value).toISOString();
    if (input.type === "date") return input.value;
    return input.value.trim();
  }

  function assetForRecord(table, record) {
    if (table === "media_gallery") return record.storage_path || record.file_url;
    const assetField = modules[table].fields.find(function (field) { return field.type === "file"; });
    return assetField ? record[assetField.name] : null;
  }

  async function saveRecord(event) {
    event.preventDefault();
    if (!recordForm.reportValidity()) return;
    const table = recordForm.dataset.table;
    const id = recordForm.dataset.id;
    const existing = (recordsByModule.get(table) || []).find(function (record) {
      return String(record.id || record.section_key) === String(id);
    });
    const record = {};
    modules[table].fields.forEach(function (field) {
      if (field.type === "file") return;
      const input = recordForm.elements.namedItem(field.name);
      if (input) record[field.name] = fieldValue(input);
    });
    if (record.slug === "") record.slug = slugify(record.title);
    if ((table === "programmes" || table === "projects" || table === "news") && !record.slug) {
      record.slug = slugify(record.title);
    }
    const uploadInput = recordForm.querySelector('input[type="file"]');
    let uploaded = null;
    const oldAsset = existing ? assetForRecord(table, existing) : null;
    const submit = recordForm.querySelector('button[type="submit"]');
    const submitLabel = submit.textContent;
    submit.disabled = true;
    try {
      if (uploadInput && uploadInput.files && uploadInput.files[0]) {
        const file = uploadInput.files[0];
        uploaded = await app.uploadMediaAsset(file, {
          allowVideo: uploadInput.dataset.media === "true",
          onProgress: function (bytesUploaded, bytesTotal) {
            const percentage = bytesTotal ? Math.floor(bytesUploaded / bytesTotal * 100) : 0;
            submit.textContent = "Uploading " + percentage + "%";
          }
        });
        const column = uploadInput.dataset.assetColumn;
        record[column] = uploaded.file_url;
        if (table === "media_gallery") {
          record.storage_path = uploaded.storage_path;
          record.media_type = uploaded.media_type;
        }
      } else if (table === "media_gallery" && existing) {
        record.storage_path = existing.storage_path;
        record.file_url = existing.file_url;
      } else if (existing) {
        const fileField = modules[table].fields.find(function (field) { return field.type === "file"; });
        if (fileField && !record[fileField.name]) record[fileField.name] = existing[fileField.name];
      }

      if (uploaded) submit.textContent = "Saving record…";
      if (table === "homepage_content") {
        await app.upsertHomepageContent(record);
      } else if (existing) {
        await app.updateRecord(table, id, record);
      } else {
        await app.createRecord(table, record);
      }
      dialog.close();
    } catch (error) {
      if (uploaded) {
        try {
          await app.removeMediaObject(uploaded.storage_path);
        } catch (cleanupError) {
          showToast("Save failed (" + error.message + "); uploaded file cleanup also failed (" + cleanupError.message + ").");
          return;
        }
      }
      showToast("Could not save " + singular(table) + ": " + error.message);
      return;
    } finally {
      submit.textContent = submitLabel;
      submit.disabled = false;
    }
    if (uploaded && oldAsset && oldAsset !== uploaded.storage_path && oldAsset !== uploaded.file_url) {
      try {
        await app.removeMediaObject(oldAsset);
      } catch (cleanupError) {
        showToast("Saved, but the replaced media could not be removed: " + cleanupError.message);
      }
    }
    const reloads = await Promise.allSettled([loadModule(table), refreshDashboard()]);
    if (reloads[0].status === "rejected") {
      showToast("Saved to Supabase, but the list could not refresh: " + reloads[0].reason.message);
    } else {
      showToast((existing ? "Changes saved" : "Record created") + " in Supabase.");
    }
  }

  async function deleteRow(table, id) {
    const record = (recordsByModule.get(table) || []).find(function (item) {
      return String(item.id || item.section_key) === String(id);
    });
    if (!record || !window.confirm("Delete this " + singular(table) + " record?")) return;
    try {
      const deleted = table === "homepage_content"
        ? await app.deleteRecord(table, record.section_key)
        : await app.deleteRecord(table, record.id);
      let cleanupMessage = "";
      if (table === "media_gallery" || modules[table].fields.some(function (field) { return field.type === "file"; })) {
        const asset = assetForRecord(table, deleted);
        if (asset) {
          try {
            await app.removeMediaObject(asset);
          } catch (cleanupError) {
            cleanupMessage = " The database record is deleted, but its media file could not be removed: " + cleanupError.message;
          }
        }
      }
      const reloads = await Promise.allSettled([loadModule(table), refreshDashboard()]);
      if (reloads[0].status === "rejected") {
        showToast("Record deleted, but the list could not refresh: " + reloads[0].reason.message);
      } else {
        showToast("Record deleted from Supabase." + cleanupMessage);
      }
    } catch (error) {
      showToast("Delete failed: " + error.message);
    }
  }

  function renderDashboardStats(summary) {
    const host = document.getElementById("dashboard-stats");
    const cards = [
      ["programmes", "Programmes"],
      ["projects", "Projects"],
      ["events", "Events"],
      ["donations", "Donation records"],
      ["members", "Members"],
      ["media", "Gallery items"]
    ];
    host.replaceChildren();
    cards.forEach(function (card) {
      const element = make("article", { className: "card" });
      element.append(make("div", { className: "card-label" }, card[1]), make("div", { className: "card-value" }, String(summary[card[0]])));
      host.append(element);
    });
    const totals = Object.keys(summary.donationsByCurrency || {}).sort().map(function (currency) {
      return currency + " " + Number(summary.donationsByCurrency[currency]).toLocaleString(undefined, { maximumFractionDigits: 2 });
    });
    document.getElementById("donation-summary").textContent = totals.length ? totals.join(" · ") : "No donations recorded this month.";
  }

  async function refreshDashboard() {
    dashboardStatus.textContent = "Loading dashboard data…";
    dashboardStatus.classList.remove("error");
    try {
      const summary = await app.getDashboardSummary();
      renderDashboardStats(summary);
      dashboardStatus.textContent = "Summary refreshed from Supabase.";
    } catch (error) {
      dashboardStatus.textContent = "Could not load dashboard totals: " + error.message;
      dashboardStatus.classList.add("error");
    }
    try {
      const activity = await app.getRecentActivity(8);
      activityList.replaceChildren();
      activity.forEach(function (item) {
        const row = document.createElement("li");
        row.append(make("span", {}, (modules[item.table] ? modules[item.table].label : item.table) + ": " + (item.label || "Record")), make("time", {}, formatDate(item.at)));
        activityList.append(row);
      });
      activityStatus.textContent = activity.length ? "" : "No records are available yet.";
    } catch (error) {
      activityStatus.textContent = "Could not load recent records: " + error.message;
      activityStatus.classList.add("error");
    }
  }

  function makeReportCard(label, value) {
    const card = make("article", { className: "card" });
    card.append(make("div", { className: "card-label" }, label), make("div", { className: "card-value" }, String(value)));
    return card;
  }

  async function loadReports() {
    const status = document.getElementById("reports-status");
    const cards = document.getElementById("report-stats");
    const summary = document.getElementById("report-summary");
    status.textContent = "Loading report data…";
    status.classList.remove("error");
    try {
      const result = await Promise.all([
        app.listRecords("programmes"),
        app.listRecords("projects"),
        app.listRecords("events"),
        app.listRecords("donations"),
        app.listRecords("media_gallery"),
        app.listRecords("impact_metrics")
      ]);
      const labels = ["Programmes", "Projects", "Events", "Donations", "Media items", "Impact metrics"];
      cards.replaceChildren();
      result.forEach(function (records, index) {
        cards.append(makeReportCard(labels[index], records.length));
      });
      const currencies = {};
      result[3].forEach(function (record) {
        const currency = record.currency || "UGX";
        currencies[currency] = (currencies[currency] || 0) + Number(record.amount || 0);
      });
      const currencySummary = Object.keys(currencies).sort().map(function (currency) {
        return currency + " " + currencies[currency].toLocaleString(undefined, { maximumFractionDigits: 2 });
      }).join(" · ") || "No donations recorded.";
      summary.replaceChildren();
      const reportTable = document.createElement("table");
      const reportHead = document.createElement("thead");
      reportHead.append(make("tr", {}, ""));
      reportHead.firstChild.append(make("th", {}, "Report"), make("th", {}, "Live result"));
      const reportBody = document.createElement("tbody");
      [
        ["Cash and other donation totals by currency", currencySummary],
        ["Published programmes", result[0].filter(function (item) { return item.status === "published"; }).length],
        ["Published projects", result[1].filter(function (item) { return item.status === "published"; }).length],
        ["Published future events", result[2].filter(function (item) { return item.status === "published" && new Date(item.event_date) >= new Date(); }).length],
        ["Media items", result[4].length],
        ["Impact metrics", result[5].length]
      ].forEach(function (rowData) {
        const row = document.createElement("tr");
        row.append(make("td", {}, rowData[0]), make("td", {}, String(rowData[1])));
        reportBody.append(row);
      });
      reportTable.append(reportHead, reportBody);
      summary.append(reportTable);
      status.textContent = "Reports refreshed from live Supabase records.";
    } catch (error) {
      status.textContent = "Could not load reports: " + error.message;
      status.classList.add("error");
    }
  }

  function escapeCsv(value) {
    return '"' + String(value == null ? "" : value).replace(/"/g, '""') + '"';
  }

  function exportDonations() {
    const records = recordsByModule.get("donations") || [];
    if (!records.length) {
      showToast("There are no donation records to export.");
      return;
    }
    const columns = modules.donations.columns.map(function (item) { return item[0]; });
    const lines = [columns.map(escapeCsv).join(",")].concat(records.map(function (record) {
      return columns.map(function (column) { return escapeCsv(record[column]); }).join(",");
    }));
    const blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = make("a", { href: url, download: "donations.csv" });
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function loadDocuments() {
    const status = document.getElementById("documents-status");
    const list = document.getElementById("document-list");
    status.textContent = "Loading documents…";
    status.classList.remove("error");
    try {
      const files = await app.listDocuments();
      list.replaceChildren();
      if (!files.length) {
        list.textContent = "No private documents found.";
        status.textContent = "";
        return;
      }
      files.forEach(function (file) {
        const row = make("div", { className: "recent-list" });
        const name = make("span", {}, file.name);
        const actions = make("span", { className: "row-actions" });
        const download = make("button", { className: "button secondary", type: "button", "data-document-download": file.name }, "Open securely");
        const remove = make("button", { className: "button danger", type: "button", "data-document-delete": file.name }, "Delete");
        actions.append(download, remove);
        row.append(name, actions);
        list.append(row);
      });
      status.textContent = files.length + " private document(s).";
    } catch (error) {
      status.textContent = "Could not load documents: " + error.message;
      status.classList.add("error");
    }
  }

  async function refreshAll() {
    await Promise.allSettled(tableNames.map(loadModule));
    await refreshDashboard();
  }

  function bindEvents() {
    const sidebar = document.querySelector(".sidebar");
    const menuToggle = document.getElementById("mobile-menu-toggle");
    menuToggle.addEventListener("click", function () {
      const open = sidebar.classList.toggle("nav-open");
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close dashboard navigation" : "Open dashboard navigation");
    });
    navigation.addEventListener("click", function (event) {
      const link = event.target.closest("[data-page]");
      if (!link) return;
      event.preventDefault();
      if (location.hash !== link.getAttribute("href")) history.pushState(null, "", link.getAttribute("href"));
      activatePage(link.dataset.page);
      sidebar.classList.remove("nav-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open dashboard navigation");
    });
    window.addEventListener("hashchange", function () { activatePage(location.hash.slice(1)); });
    window.addEventListener("focus", function () {
      if (currentUser) refreshAll();
    });
    modulePages.addEventListener("click", function (event) {
      const create = event.target.closest("[data-create]");
      if (create) {
        openRecordForm(create.dataset.create, null);
        return;
      }
      const edit = event.target.closest("[data-edit]");
      if (edit) {
        const row = (recordsByModule.get(edit.dataset.edit) || []).find(function (item) {
          return String(item.id || item.section_key) === String(edit.dataset.id);
        });
        if (row) openRecordForm(edit.dataset.edit, row);
        return;
      }
      const remove = event.target.closest("[data-delete]");
      if (remove) deleteRow(remove.dataset.delete, remove.dataset.id);
    });
    modulePages.addEventListener("input", function (event) {
      const search = event.target.closest("[data-search]");
      if (search) renderModule(search.dataset.search);
    });
    recordForm.addEventListener("submit", saveRecord);
    recordForm.addEventListener("click", function (event) {
      if (event.target.closest("[data-close-record]")) dialog.close();
    });
    document.getElementById("refresh-dashboard").addEventListener("click", refreshAll);
    document.getElementById("export-donations").addEventListener("click", exportDonations);
    document.getElementById("document-file").addEventListener("change", function (event) {
      document.getElementById("document-name").textContent = event.target.files[0] ? event.target.files[0].name : "No document selected";
    });
    document.getElementById("document-form").addEventListener("submit", async function (event) {
      event.preventDefault();
      const input = document.getElementById("document-file");
      if (!input.files[0]) return;
      const button = event.currentTarget.querySelector('button[type="submit"]');
      button.disabled = true;
      try {
        await app.uploadDocument(input.files[0]);
        event.currentTarget.reset();
        document.getElementById("document-name").textContent = "No document selected";
        await loadDocuments();
        showToast("Private document uploaded.");
      } catch (error) {
        document.getElementById("documents-status").textContent = "Upload failed: " + error.message;
        document.getElementById("documents-status").classList.add("error");
      } finally {
        button.disabled = false;
      }
    });
    document.getElementById("document-list").addEventListener("click", async function (event) {
      const download = event.target.closest("[data-document-download]");
      const remove = event.target.closest("[data-document-delete]");
      if (download) {
        try {
          const url = await app.createDocumentSignedUrl(download.dataset.documentDownload);
          window.open(url, "_blank", "noopener,noreferrer");
        } catch (error) {
          showToast("Could not open document: " + error.message);
        }
      } else if (remove && window.confirm("Delete this private document?")) {
        try {
          await app.deleteDocument(remove.dataset.documentDelete);
          await loadDocuments();
          showToast("Private document deleted.");
        } catch (error) {
          showToast("Document deletion failed: " + error.message);
        }
      }
    });
    document.getElementById("sign-out").addEventListener("click", async function () {
      try {
        await window.AdminAuth.signOut();
        location.replace("admin-login.html");
      } catch (error) {
        showToast("Could not sign out: " + error.message);
      }
    });
    const passwordDialog = document.getElementById("password-dialog");
    const passwordForm = document.getElementById("password-form");
    document.getElementById("change-password").addEventListener("click", function () {
      document.getElementById("password-error").hidden = true;
      passwordForm.reset();
      passwordDialog.showModal();
    });
    document.getElementById("cancel-password").addEventListener("click", function () { passwordDialog.close(); });
    passwordForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      const values = new FormData(passwordForm);
      const next = values.get("password").toString();
      const error = document.getElementById("password-error");
      if (next !== values.get("confirm").toString()) {
        error.textContent = "The new passwords do not match.";
        error.hidden = false;
        return;
      }
      const button = passwordForm.querySelector('button[type="submit"]');
      button.disabled = true;
      error.hidden = true;
      try {
        await window.AdminAuth.changePassword(values.get("current").toString(), next);
        passwordDialog.close();
        passwordForm.reset();
        showToast("Password updated.");
      } catch (failure) {
        error.textContent = failure.message || "Password could not be updated.";
        error.hidden = false;
      } finally {
        button.disabled = false;
      }
    });
  }

  function onAuthenticated(event) {
    currentUser = event.detail.user;
    document.getElementById("auth-user-label").textContent = currentUser.email || "Signed in";
    document.getElementById("admin-app").hidden = false;
    refreshAll();
    activatePage(location.hash.slice(1) || "dashboard");
    realtimeCleanup = app.watchTables(tableNames, function (table) {
      loadModule(table).catch(function (error) {
        showToast("Live refresh failed for " + modules[table].label.toLowerCase() + ": " + error.message);
      });
      refreshDashboard();
      if (location.hash === "#reports") loadReports();
    }, function (status, error) {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        dashboardStatus.textContent = "Database realtime is unavailable: " + (error && error.message ? error.message : status) + ". Saved changes still reload after each operation.";
      }
    });
    window.addEventListener("beforeunload", function () {
      if (realtimeCleanup) realtimeCleanup();
    }, { once: true });
  }

  buildPages();
  bindEvents();
  document.addEventListener("admin-authenticated", onAuthenticated, { once: true });
}());
