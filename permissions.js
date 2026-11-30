(function (global) {
  "use strict";

  const permissions = [
    "media.upload", "media.edit", "media.delete", "media.feature",
    "team.create", "team.update", "team.reorder", "team.archive", "team.publish",
    "testimonials.create", "testimonials.update", "testimonials.delete", "testimonials.feature", "testimonials.publish",
    "pages.edit_copy", "pages.publish", "projects.manage", "metrics.update",
    "documents.upload", "documents.manage", "documents.delete",
    "users.invite", "users.suspend", "roles.assign", "permissions.manage",
    "audit_logs.view", "settings.manage",
    "members.manage", "programmes.manage", "events.manage", "donations.manage",
    "reports.view", "news.manage"
  ];

  const contentPermissions = [
    "media.upload", "media.edit", "media.delete", "media.feature",
    "team.create", "team.update", "team.reorder", "team.archive", "team.publish",
    "testimonials.create", "testimonials.update", "testimonials.delete", "testimonials.feature", "testimonials.publish",
    "pages.edit_copy", "pages.publish", "projects.manage", "metrics.update",
    "documents.upload", "documents.manage", "documents.delete", "news.manage"
  ];

  const rolePermissions = {
    super_admin: permissions,
    admin: contentPermissions.concat([
      "members.manage", "programmes.manage", "events.manage", "donations.manage", "reports.view"
    ]),
    content_editor: contentPermissions,
    contributor: ["media.upload", "team.create", "testimonials.create", "documents.upload"]
  };

  const modulePermissions = {
    dashboard: null,
    members: "members.manage",
    programmes: "programmes.manage",
    projects: "projects.manage",
    events: "events.manage",
    donations: "donations.manage",
    media: "media.upload",
    gallery: "media.upload",
    homepage: "pages.edit_copy",
    board: "team.create",
    testimonials: "testimonials.create",
    news: "news.manage",
    "impact-stats": "metrics.update",
    reports: "reports.view",
    documentation: "documents.upload",
    users: "users.invite",
    "audit-logs": "audit_logs.view",
    settings: "settings.manage"
  };

  function hasRole(user, roleName) {
    return Boolean(user && user.role === roleName);
  }

  function hasPermission(user, permissionName) {
    if (!user || !rolePermissions[user.role] || permissions.indexOf(permissionName) === -1) return false;
    if (hasRole(user, "super_admin")) return true;
    if (user.overrides && Object.prototype.hasOwnProperty.call(user.overrides, permissionName)) {
      return user.overrides[permissionName] === true;
    }
    return rolePermissions[user.role].indexOf(permissionName) !== -1;
  }

  function canAccessModule(user, moduleName) {
    if (!Object.prototype.hasOwnProperty.call(modulePermissions, moduleName)) return false;
    const requiredPermission = modulePermissions[moduleName];
    return requiredPermission === null || hasPermission(user, requiredPermission);
  }

  function requirePermission(user, permissionName) {
    if (hasPermission(user, permissionName)) return true;
    const error = new Error("Permission denied: " + permissionName);
    error.name = "PermissionDeniedError";
    throw error;
  }

  global.AdminPermissions = Object.freeze({
    hasRole: hasRole,
    hasPermission: hasPermission,
    canAccessModule: canAccessModule,
    requirePermission: requirePermission
  });
}(window));
