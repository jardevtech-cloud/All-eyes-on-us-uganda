(function (global) {
  "use strict";

  const config = global.SUPABASE_CONFIG || {};
  const tableSpecs = {
    programmes: {
      columns: "id,title,slug,summary,description,cover_image_url,status,created_at,updated_at",
      order: ["title", true],
      public: true,
      publishField: "status"
    },
    projects: {
      columns: "id,title,slug,summary,description,location,cover_image_url,status,created_at,updated_at",
      order: ["title", true],
      public: true,
      publishField: "status"
    },
    events: {
      columns: "id,title,description,event_date,location,cover_image_url,status,created_at",
      order: ["event_date", true],
      public: true,
      publishField: "status"
    },
    donations: {
      columns: "id,donor_name,donor_email,amount,currency,purpose,payment_method,donation_date,notes,created_at",
      order: ["donation_date", false],
      public: false
    },
    members: {
      columns: "id,full_name,role,email,phone,photo_url,status,joined_at,created_at",
      order: ["full_name", true],
      public: false
    },
    board_members: {
      columns: "id,full_name,position,bio,photo_url,display_order,created_at",
      order: ["display_order", true],
      public: true
    },
    testimonials: {
      columns: "id,author_name,author_role,quote,photo_url,display_order,created_at",
      order: ["display_order", true],
      public: true
    },
    news: {
      columns: "id,title,slug,excerpt,content,cover_image_url,published_at,created_at",
      order: ["published_at", false],
      public: true,
      publishField: "published_at"
    },
    media_gallery: {
      columns: "id,title,caption,media_type,file_url,storage_path,programme_id,created_at",
      order: ["created_at", false],
      public: true
    },
    impact_metrics: {
      columns: "id,label,value,icon,display_order,updated_at",
      order: ["display_order", true],
      public: true
    },
    homepage_content: {
      columns: "section_key,title,subtitle,body,cta_text,cta_link,media_url,updated_at",
      order: ["section_key", true],
      public: true,
      key: "section_key"
    }
  };
  const publicTables = Object.keys(tableSpecs).filter(function (name) {
    return tableSpecs[name].public;
  });
  let validProjectUrl = false;
  try {
    const projectUrl = new URL(config.url);
    validProjectUrl = projectUrl.hostname.length > 0 &&
      (projectUrl.protocol === "https:" ||
        (projectUrl.protocol === "http:" && ["localhost", "127.0.0.1", "::1"].indexOf(projectUrl.hostname) !== -1));
  } catch (error) {
    validProjectUrl = false;
  }

  const configured = Boolean(
    global.supabase &&
    validProjectUrl &&
    typeof config.anonKey === "string" &&
    config.anonKey.length > 20
  );
  const client = configured
    ? global.supabase.createClient(config.url, config.anonKey, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true
      }
    })
    : null;

  function getClient() {
    if (!client) {
      throw new Error("Supabase is not configured. Add the project URL and publishable/anon key to supabase-config.js.");
    }
    return client;
  }

  function getTableSpec(table) {
    if (!Object.prototype.hasOwnProperty.call(tableSpecs, table)) {
      throw new Error("Unsupported Supabase table: " + table);
    }
    return tableSpecs[table];
  }

  async function requireAuthenticatedUser(activeClient) {
    const result = await activeClient.auth.getUser();
    if (result.error) throw result.error;
    if (!result.data.user) throw new Error("Sign in before changing Supabase data or using private storage.");
    return result.data.user;
  }

  function createStoragePath(file) {
    if (!global.crypto || typeof global.crypto.randomUUID !== "function") {
      throw new Error("Secure file uploads require a browser with crypto.randomUUID support.");
    }
    const fileName = file.name.split(/[\\/]/).pop();
    const safeFileName = fileName.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[.-]+|[.-]+$/g, "") || "upload";
    return global.crypto.randomUUID() + "-" + safeFileName;
  }

  function getResumableUploadEndpoint() {
    const projectUrl = new URL(config.url);
    const projectSuffix = ".supabase.co";
    const storageHost = projectUrl.hostname.endsWith(projectSuffix)
      ? projectUrl.hostname.slice(0, -projectSuffix.length) + ".storage.supabase.co"
      : projectUrl.host;
    return projectUrl.protocol + "//" + storageHost + "/storage/v1/upload/resumable";
  }

  async function uploadResumable(activeClient, storagePath, file, onProgress) {
    if (!global.tus || typeof global.tus.Upload !== "function") {
      throw new Error("Resumable upload support is unavailable. Reload the page and try again.");
    }
    const sessionResult = await activeClient.auth.getSession();
    if (sessionResult.error) throw sessionResult.error;
    const session = sessionResult.data && sessionResult.data.session;
    if (!session || !session.access_token) {
      throw new Error("Your sign-in session expired. Sign in again before uploading media.");
    }

    return new Promise(function (resolve, reject) {
      const upload = new global.tus.Upload(file, {
        endpoint: getResumableUploadEndpoint(),
        retryDelays: [0, 3000, 5000, 10000, 20000],
        headers: {
          authorization: "Bearer " + session.access_token
        },
        uploadDataDuringCreation: true,
        removeFingerprintOnSuccess: true,
        chunkSize: 6 * 1024 * 1024,
        metadata: {
          bucketName: "media",
          objectName: storagePath,
          contentType: file.type,
          cacheControl: "3600"
        },
        onError: reject,
        onProgress: function (bytesUploaded, bytesTotal) {
          if (typeof onProgress === "function") onProgress(bytesUploaded, bytesTotal);
        },
        onSuccess: resolve
      });
      upload.start();
    });
  }

  function withOrder(query, table, options) {
    const spec = getTableSpec(table);
    const order = options && options.orderBy ? [options.orderBy, options.ascending !== false] : spec.order;
    if (order) query = query.order(order[0], { ascending: order[1] });
    if (options && Number.isInteger(options.limit)) query = query.limit(options.limit);
    return query;
  }

  function applyPublicFilter(query, table) {
    const spec = getTableSpec(table);
    if (!spec.public) throw new Error(table + " data is private and is not available on public pages.");
    if (spec.publishField === "status") query = query.eq("status", "published");
    if (spec.publishField === "published_at") query = query.not("published_at", "is", null);
    if (table === "events") query = query.gte("event_date", new Date().toISOString());
    return query;
  }

  async function listRecords(table, options) {
    const spec = getTableSpec(table);
    const records = [];
    const pageSize = 1000;
    const requestedLimit = options && Number.isInteger(options.limit) ? options.limit : null;
    let offset = 0;
    while (true) {
      let query = getClient().from(table).select(spec.columns);
      if (options && options.publicOnly) query = applyPublicFilter(query, table);
      query = withOrder(query, table, options);
      if (requestedLimit === null) query = query.range(offset, offset + pageSize - 1);
      const result = await query;
      if (result.error) throw result.error;
      if (!Array.isArray(result.data)) throw new Error("Supabase returned an invalid " + table + " response.");
      records.push.apply(records, result.data);
      if (requestedLimit !== null || result.data.length < pageSize) return records;
      offset += pageSize;
    }
  }

  function cleanRecord(table, record) {
    const spec = getTableSpec(table);
    const allowed = new Set(spec.columns.split(",").filter(function (column) {
      return column !== "id" && column !== "created_at" && column !== "updated_at";
    }));
    const cleaned = {};
    Object.keys(record || {}).forEach(function (key) {
      if (!allowed.has(key)) throw new Error("Unsupported " + table + " field: " + key);
      cleaned[key] = record[key];
    });
    return cleaned;
  }

  function setGeneratedFields(table, record, isUpdate) {
    const spec = getTableSpec(table);
    const columns = spec.columns.split(",");
    const now = new Date().toISOString();
    if (!isUpdate && columns.indexOf("id") !== -1 && !record.id) {
      record.id = global.crypto.randomUUID();
    }
    if (!isUpdate && columns.indexOf("created_at") !== -1 && !record.created_at) {
      record.created_at = now;
    }
    if (columns.indexOf("updated_at") !== -1) record.updated_at = now;
    return record;
  }

  async function createRecord(table, record) {
    await requireAuthenticatedUser(getClient());
    const row = setGeneratedFields(table, cleanRecord(table, record), false);
    const result = await getClient().from(table).insert(row).select(getTableSpec(table).columns).single();
    if (result.error) throw result.error;
    if (!result.data) throw new Error("Supabase did not return the created " + table + " record.");
    return result.data;
  }

  async function updateRecord(table, id, record) {
    if (!id) throw new Error("A record ID is required for updates.");
    await requireAuthenticatedUser(getClient());
    const row = setGeneratedFields(table, cleanRecord(table, record), true);
    const result = await getClient().from(table).update(row).eq("id", id).select(getTableSpec(table).columns).maybeSingle();
    if (result.error) throw result.error;
    if (!result.data) throw new Error("The " + table + " record was not found or could not be updated.");
    return result.data;
  }

  async function upsertHomepageContent(record) {
    const table = "homepage_content";
    await requireAuthenticatedUser(getClient());
    const row = cleanRecord(table, record);
    if (!row.section_key || !row.section_key.trim()) throw new Error("A homepage section key is required.");
    row.updated_at = new Date().toISOString();
    const result = await getClient()
      .from(table)
      .upsert(row, { onConflict: "section_key" })
      .select(getTableSpec(table).columns)
      .single();
    if (result.error) throw result.error;
    if (!result.data) throw new Error("Supabase did not return the saved homepage section.");
    return result.data;
  }

  async function deleteRecord(table, id) {
    if (!id) throw new Error("A record ID is required for deletion.");
    await requireAuthenticatedUser(getClient());
    const spec = getTableSpec(table);
    const key = spec.key || "id";
    const result = await getClient()
      .from(table)
      .delete()
      .eq(key, id)
      .select(spec.columns)
      .maybeSingle();
    if (result.error) throw result.error;
    if (!result.data) throw new Error("The " + table + " record was not found or could not be deleted.");
    return result.data;
  }

  async function countRecords(table, filters) {
    const spec = getTableSpec(table);
    let query = getClient().from(table).select("id", { count: "exact", head: true });
    (filters || []).forEach(function (filter) {
      query = query[filter.operator](filter.column, filter.value);
    });
    const result = await query;
    if (result.error) throw result.error;
    if (typeof result.count !== "number") throw new Error("Supabase did not return the " + table + " count.");
    return result.count;
  }

  async function getDashboardSummary() {
    const now = new Date();
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
    const counts = await Promise.all([
      countRecords("programmes"),
      countRecords("projects"),
      countRecords("events"),
      countRecords("donations"),
      countRecords("members"),
      countRecords("media_gallery")
    ]);
    const donationsByCurrency = {};
    let offset = 0;
    while (true) {
      const result = await getClient()
        .from("donations")
        .select("amount,currency")
        .gte("donation_date", monthStart)
        .order("donation_date", { ascending: false })
        .range(offset, offset + 999);
      if (result.error) throw result.error;
      if (!Array.isArray(result.data)) throw new Error("Supabase returned an invalid donations summary response.");
      result.data.forEach(function (donation) {
        const currency = donation.currency || "UGX";
        donationsByCurrency[currency] = (donationsByCurrency[currency] || 0) + Number(donation.amount || 0);
      });
      if (result.data.length < 1000) break;
      offset += 1000;
    }
    return {
      programmes: counts[0],
      projects: counts[1],
      events: counts[2],
      donations: counts[3],
      members: counts[4],
      media: counts[5],
      donationsByCurrency: donationsByCurrency
    };
  }

  async function getRecentActivity(limit) {
    const perTable = Math.max(1, Math.min(Number(limit) || 5, 20));
    const sources = ["events", "donations", "media_gallery", "members", "news", "programmes", "projects"];
    const results = await Promise.all(sources.map(function (table) {
      return listRecords(table, { limit: perTable, orderBy: "created_at", ascending: false });
    }));
    const activity = [];
    sources.forEach(function (table, index) {
      results[index].forEach(function (record) {
        activity.push({
          table: table,
          label: record.title || record.donor_name || record.full_name || record.label || record.section_key,
          at: record.created_at || record.donation_date || record.event_date || record.updated_at
        });
      });
    });
    return activity
      .filter(function (entry) { return entry.at; })
      .sort(function (left, right) { return new Date(right.at).getTime() - new Date(left.at).getTime(); })
      .slice(0, perTable);
  }

  async function getRecordsForReport(table) {
    return listRecords(table);
  }

  async function uploadMediaAsset(file, options) {
    const activeClient = getClient();
    await requireAuthenticatedUser(activeClient);
    if (!file) throw new Error("Choose an image or media file.");
    const allowVideo = Boolean(options && options.allowVideo);
    const mediaType = file.type.indexOf("image/") === 0
      ? "image"
      : allowVideo && file.type.indexOf("video/") === 0
        ? "video"
        : "";
    if (!mediaType) throw new Error(allowVideo ? "Choose an image or video file." : "Choose an image file.");

    const storagePath = createStoragePath(file);
    const storage = activeClient.storage.from("media");
    if (file.size > 6 * 1024 * 1024) {
      await uploadResumable(activeClient, storagePath, file, options && options.onProgress);
    } else {
      const uploadResult = await storage.upload(storagePath, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false
      });
      if (uploadResult.error) throw uploadResult.error;
    }

    const publicUrlResult = storage.getPublicUrl(storagePath);
    const fileUrl = publicUrlResult.data && publicUrlResult.data.publicUrl;
    if (!fileUrl) {
      const cleanupResult = await storage.remove([storagePath]);
      if (cleanupResult.error) {
        throw new Error("Could not generate the public media URL, and cleanup failed: " + cleanupResult.error.message);
      }
      throw new Error("Supabase did not return a public URL for the uploaded media.");
    }
    return { file_url: fileUrl, storage_path: storagePath, media_type: mediaType };
  }

  function mediaPathFromUrl(value) {
    if (!value) return null;
    try {
      const url = new URL(value, global.location.href);
      const marker = "/storage/v1/object/public/media/";
      const index = url.pathname.indexOf(marker);
      return index === -1 ? null : decodeURIComponent(url.pathname.slice(index + marker.length));
    } catch (error) {
      return null;
    }
  }

  async function removeMediaObject(pathOrUrl) {
    await requireAuthenticatedUser(getClient());
    const storagePath = pathOrUrl && pathOrUrl.indexOf("/storage/v1/") === -1
      ? pathOrUrl
      : mediaPathFromUrl(pathOrUrl);
    if (!storagePath) return false;
    const result = await getClient().storage.from("media").remove([storagePath]);
    if (result.error) throw result.error;
    return true;
  }

  async function listDocuments() {
    const activeClient = getClient();
    await requireAuthenticatedUser(activeClient);
    const result = await activeClient.storage.from("documents").list("", {
      limit: 100,
      sortBy: { column: "name", order: "asc" }
    });
    if (result.error) throw result.error;
    if (!Array.isArray(result.data)) throw new Error("Supabase returned an invalid documents response.");
    return result.data;
  }

  async function uploadDocument(file) {
    const activeClient = getClient();
    await requireAuthenticatedUser(activeClient);
    if (!file) throw new Error("Choose a document to upload.");
    const storagePath = createStoragePath(file);
    const result = await activeClient.storage.from("documents").upload(storagePath, file, {
      contentType: file.type || "application/octet-stream",
      upsert: false
    });
    if (result.error) throw result.error;
    return storagePath;
  }

  async function deleteDocument(storagePath) {
    const activeClient = getClient();
    await requireAuthenticatedUser(activeClient);
    if (!storagePath) throw new Error("Choose a document to delete.");
    const result = await activeClient.storage.from("documents").remove([storagePath]);
    if (result.error) throw result.error;
    return true;
  }

  async function createDocumentSignedUrl(storagePath) {
    const activeClient = getClient();
    await requireAuthenticatedUser(activeClient);
    if (!storagePath) throw new Error("Choose a document first.");
    const result = await activeClient.storage.from("documents").createSignedUrl(storagePath, 60);
    if (result.error) throw result.error;
    if (!result.data || !result.data.signedUrl) {
      throw new Error("Supabase did not return a private document link.");
    }
    return result.data.signedUrl;
  }

  function watchTables(tables, onChange, onStatus) {
    const activeClient = getClient();
    const allowedTables = tables.filter(function (table) {
      getTableSpec(table);
      return true;
    });
    const channel = activeClient.channel("site-content-" + global.crypto.randomUUID());
    allowedTables.forEach(function (table) {
      channel.on("postgres_changes", {
        event: "*",
        schema: "public",
        table: table
      }, function (payload) {
        onChange(table, payload);
      });
    });
    channel.subscribe(function (status, error) {
      if (onStatus) onStatus(status, error || null);
    });
    return function () {
      activeClient.removeChannel(channel);
    };
  }

  global.SupabaseApp = Object.freeze({
    configured: configured,
    client: client,
    getClient: getClient,
    tableSpecs: tableSpecs,
    publicTables: publicTables,
    listRecords: listRecords,
    listPublicRecords: function (table, options) {
      return listRecords(table, Object.assign({}, options || {}, { publicOnly: true }));
    },
    createRecord: createRecord,
    updateRecord: updateRecord,
    upsertHomepageContent: upsertHomepageContent,
    deleteRecord: deleteRecord,
    countRecords: countRecords,
    getDashboardSummary: getDashboardSummary,
    getRecentActivity: getRecentActivity,
    getRecordsForReport: getRecordsForReport,
    uploadMediaAsset: uploadMediaAsset,
    removeMediaObject: removeMediaObject,
    listDocuments: listDocuments,
    uploadDocument: uploadDocument,
    deleteDocument: deleteDocument,
    createDocumentSignedUrl: createDocumentSignedUrl,
    watchTables: watchTables
  });
}(window));
