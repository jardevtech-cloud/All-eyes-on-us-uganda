(function () {
  "use strict";

  const app = document.querySelector(".app");
  const gate = document.getElementById("admin-auth-gate");
  const status = document.getElementById("admin-auth-status");

  function showGate(message) {
    status.textContent = message;
    gate.hidden = false;
  }

  async function initializeAdmin() {
    if (!window.AdminAuth || !window.AdminAuth.isConfigured) {
      showGate("Authentication setup is required. Add the Supabase project URL and public anon key to supabase-config.js, then apply supabase/schema.sql.");
      return;
    }

    try {
      const identity = await window.AdminAuth.resolveSessionRole();
      if (!identity) {
        window.location.replace("admin-login.html");
        return;
      }

      app.hidden = false;
      gate.hidden = true;
      document.dispatchEvent(new CustomEvent("admin-authenticated", { detail: identity }));
    } catch (error) {
      showGate(error.message || "Could not verify your admin account. Please try again.");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeAdmin, { once: true });
  } else {
    initializeAdmin();
  }
}());
