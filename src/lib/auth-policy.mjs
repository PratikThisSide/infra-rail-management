const USER_ROLES = new Set(['admin', 'technician', 'employee']);
const PROFILE_FIELDS = new Set(['name', 'department', 'phone']);

export function getTrustedUserRole(user) {
  const role = user?.app_metadata?.role;
  return USER_ROLES.has(role) ? role : 'employee';
}

export function buildSignupMetadata({ name, department, phone }) {
  return {
    user_metadata: { name, department, phone },
    app_metadata: { role: 'employee' },
  };
}

export function buildProfileMetadataPatch(updates) {
  if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
    return null;
  }

  const entries = Object.entries(updates);
  if (entries.length === 0 || entries.some(([field]) => !PROFILE_FIELDS.has(field))) {
    return null;
  }

  return Object.fromEntries(entries);
}
