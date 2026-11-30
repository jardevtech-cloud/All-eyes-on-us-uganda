(function (global) {
  "use strict";

  const supabaseApp = global.SupabaseApp;
  const client = supabaseApp && supabaseApp.client;
  const configured = Boolean(supabaseApp && supabaseApp.configured && client);

  function getClient() {
    if (!client) {
      throw new Error("Supabase is not configured. Add the project URL and publishable/anon key to supabase-config.js.");
    }
    return client;
  }

  async function resolveSessionRole() {
    const result = await getClient().auth.getSession();
    if (result.error) throw result.error;
    if (!result.data.session) return null;

    return { user: result.data.session.user, role: "admin", isDemo: false };
  }

  async function signIn(email, password) {
    const result = await getClient().auth.signInWithPassword({
      email: email.trim(),
      password: password
    });
    if (result.error) throw result.error;
    return resolveSessionRole();
  }

  async function sendPasswordReset(email) {
    const redirectTo = new URL("admin-login.html", global.location.href).href;
    const result = await getClient().auth.resetPasswordForEmail(email, { redirectTo: redirectTo });
    if (result.error) throw result.error;
  }

  async function setPassword(password) {
    if (password.length < 12) throw new Error("Use at least 12 characters for your password.");
    if (password.length > 128) throw new Error("Passwords can be no longer than 128 characters.");

    const result = await getClient().auth.updateUser({ password: password });
    if (result.error) throw result.error;
    return resolveSessionRole();
  }

  async function changePassword(currentPassword, newPassword) {
    if (newPassword.length < 12) throw new Error("Use at least 12 characters for your new password.");
    if (newPassword.length > 128) throw new Error("Passwords can be no longer than 128 characters.");

    const activeClient = getClient();
    const userResult = await activeClient.auth.getUser();
    if (userResult.error) throw userResult.error;
    if (!userResult.data.user || !userResult.data.user.email) {
      throw new Error("The signed-in account does not have an email address.");
    }

    const reauthentication = await activeClient.auth.signInWithPassword({
      email: userResult.data.user.email,
      password: currentPassword
    });
    if (reauthentication.error) throw new Error("The current password is incorrect.");

    const updateResult = await activeClient.auth.updateUser({ password: newPassword });
    if (updateResult.error) throw updateResult.error;
  }

  async function signOut() {
    const result = await getClient().auth.signOut();
    if (result.error) throw result.error;
  }

  global.AdminAuth = Object.freeze({
    isConfigured: configured,
    client: client,
    resolveSessionRole: resolveSessionRole,
    signIn: signIn,
    sendPasswordReset: sendPasswordReset,
    setPassword: setPassword,
    changePassword: changePassword,
    signOut: signOut
  });
}(window));
