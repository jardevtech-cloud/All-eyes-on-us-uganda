(function () {
  "use strict";

  const notice = document.getElementById("auth-notice");
  const loginPane = document.getElementById("login-pane");
  const resetPane = document.getElementById("reset-pane");
  const passwordPane = document.getElementById("password-pane");
  const loginForm = document.getElementById("login-form");
  const resetForm = document.getElementById("reset-form");
  const passwordForm = document.getElementById("password-form");
  const submitButtons = Array.from(document.querySelectorAll("form button"));

  function showNotice(message, type) {
    notice.textContent = message;
    notice.className = "notice" + (type ? " " + type : "");
    notice.hidden = false;
  }

  function showPane(pane) {
    loginPane.hidden = pane !== loginPane;
    resetPane.hidden = pane !== resetPane;
    passwordPane.hidden = pane !== passwordPane;
    notice.hidden = true;
  }

  function displayError(error) {
    showNotice(error.message || "The request could not be completed. Please try again.", "error");
  }

  if (!window.AdminAuth || !window.AdminAuth.isConfigured) {
    showNotice("Authentication is not configured yet. Add the Supabase project URL and public anon key to supabase-config.js, then apply supabase/schema.sql.", "error");
    submitButtons.forEach(function (button) { button.disabled = true; });
    document.getElementById("show-reset").hidden = true;
  } else {
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    const authFlow = fragment.get("type");
    const hasPasswordLink = Boolean(fragment.get("access_token")) ||
      new URLSearchParams(window.location.search).has("code") ||
      window.location.hash === "#password";

    if (hasPasswordLink && (authFlow === "recovery" || authFlow === "invite" || authFlow === "signup" || !authFlow)) {
      const passwordButton = passwordForm.querySelector("button");
      passwordButton.disabled = true;
      window.AdminAuth.client.auth.getSession().then(function (result) {
        if (result.error) throw result.error;
        if (!result.data.session) throw new Error("This password link is invalid or has expired. Request a new link.");
        document.getElementById("password-title").textContent = authFlow === "invite" ? "Create your password" : "Set a new password";
        showPane(passwordPane);
        passwordButton.disabled = false;
      }).catch(displayError);
    } else if (window.location.hash === "#reset") {
      showPane(resetPane);
    } else if (window.AdminAuth.client) {
      window.AdminAuth.client.auth.getSession().then(function (result) {
        if (result.error) throw result.error;
        if (result.data.session) {
          window.AdminAuth.resolveSessionRole().then(function (identity) {
            if (identity) window.location.replace("admin.html");
          }).catch(displayError);
        }
      }).catch(displayError);
    }
  }

  document.getElementById("show-reset").addEventListener("click", function (event) {
    event.preventDefault();
    showPane(resetPane);
  });
  document.getElementById("show-login-from-reset").addEventListener("click", function (event) {
    event.preventDefault();
    showPane(loginPane);
  });

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const button = loginForm.querySelector("button");
    button.disabled = true;
    try {
      const values = new FormData(loginForm);
      const identity = await window.AdminAuth.signIn(values.get("identity").toString().trim(), values.get("password").toString());
      if (!identity) throw new Error("Sign-in did not return an authenticated session.");
      window.location.replace("admin.html");
    } catch (error) {
      displayError(error);
    } finally {
      button.disabled = false;
    }
  });

  resetForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const button = resetForm.querySelector("button");
    button.disabled = true;
    try {
      const email = new FormData(resetForm).get("email").toString().trim();
      await window.AdminAuth.sendPasswordReset(email);
      showNotice("If the account exists, a password-reset link has been sent. Check your inbox.", "success");
      resetForm.reset();
    } catch (error) {
      displayError(error);
    } finally {
      button.disabled = false;
    }
  });

  passwordForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const button = passwordForm.querySelector("button");
    button.disabled = true;
    try {
      const values = new FormData(passwordForm);
      const password = values.get("password").toString();
      if (password !== values.get("confirm").toString()) {
        throw new Error("The new passwords do not match.");
      }
      const identity = await window.AdminAuth.setPassword(password);
      if (!identity) throw new Error("Password updated, but no signed-in account was found.");
      window.location.replace("admin.html");
    } catch (error) {
      displayError(error);
    } finally {
      button.disabled = false;
    }
  });
}());
