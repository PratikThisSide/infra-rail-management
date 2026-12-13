import { getTrustedUserRole } from './auth-policy.mjs';

const CATEGORIES = new Set([
  'Computer', 'Printer', 'AC', 'Coffee Machine', 'Projector', 'Scanner', 'Phone System', 'Other',
]);
const PRIORITIES = new Set(['low', 'medium', 'high']);
const STATUSES = new Set(['pending', 'in-progress', 'completed', 'cancelled']);
const REQUEST_FIELDS = new Set(['applianceName', 'applianceCategory', 'location', 'description', 'priority']);
const ADMIN_FIELDS = new Set([...REQUEST_FIELDS, 'status', 'assignedTo', 'assignedToName', 'notes']);
const TECHNICIAN_FIELDS = new Set(['status', 'notes']);
const CLAIM_FIELDS = new Set(['assignedTo', 'assignedToName', 'status']);

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function requiredText(value, field, maxLength) {
  if (typeof value !== 'string') return { error: `${field} must be text` };
  const normalized = value.trim();
  if (!normalized) return { error: `${field} is required` };
  if (normalized.length > maxLength) return { error: `${field} must be ${maxLength} characters or fewer` };
  return { value: normalized };
}

function validateRequestFields(input) {
  const applianceName = requiredText(input.applianceName, 'Appliance name', 100);
  const location = requiredText(input.location, 'Location', 150);
  const description = requiredText(input.description, 'Description', 2000);
  if (applianceName.error) return applianceName;
  if (location.error) return location;
  if (description.error) return description;
  if (typeof input.applianceCategory !== 'string' || !CATEGORIES.has(input.applianceCategory)) {
    return { error: 'Appliance category is invalid' };
  }
  if (typeof input.priority !== 'string' || !PRIORITIES.has(input.priority)) {
    return { error: 'Priority is invalid' };
  }
  return { data: {
    applianceName: applianceName.value,
    applianceCategory: input.applianceCategory,
    location: location.value,
    description: description.value,
    priority: input.priority,
  } };
}

export function buildServiceCreateData(input) {
  if (!isRecord(input)) return { error: 'Request body must be an object' };
  if (Object.keys(input).some((field) => !REQUEST_FIELDS.has(field))) {
    return { error: 'Request contains unsupported fields' };
  }
  return validateRequestFields(input);
}

function validatePatch(input, allowedFields) {
  const keys = Object.keys(input);
  if (keys.length === 0 || keys.some((field) => !allowedFields.has(field))) {
    return { error: 'Request contains unsupported fields' };
  }

  const patch = {};
  const requestFieldPatch = {};
  for (const field of keys) {
    if (REQUEST_FIELDS.has(field)) requestFieldPatch[field] = input[field];
  }
  if (Object.keys(requestFieldPatch).length > 0) {
    const candidate = {
      applianceName: requestFieldPatch.applianceName ?? 'valid',
      applianceCategory: requestFieldPatch.applianceCategory ?? 'Other',
      location: requestFieldPatch.location ?? 'valid',
      description: requestFieldPatch.description ?? 'valid',
      priority: requestFieldPatch.priority ?? 'medium',
    };
    const validated = validateRequestFields(candidate);
    if (validated.error) return validated;
    Object.assign(patch, requestFieldPatch);
    for (const field of ['applianceName', 'location', 'description']) {
      if (field in requestFieldPatch) patch[field] = validated.data[field];
    }
  }

  if ('status' in input) {
    if (typeof input.status !== 'string' || !STATUSES.has(input.status)) return { error: 'Status is invalid' };
    patch.status = input.status;
  }
  if ('notes' in input) {
    if (typeof input.notes !== 'string' || input.notes.length > 2000) return { error: 'Notes must be 2000 characters or fewer' };
    patch.notes = input.notes.trim();
  }
  if ('assignedTo' in input || 'assignedToName' in input) {
    const assignedTo = input.assignedTo;
    const assignedToName = input.assignedToName;
    if (assignedTo !== null && (typeof assignedTo !== 'string' || assignedTo.length > 64)) {
      return { error: 'Assigned user is invalid' };
    }
    if (assignedTo === null) {
      patch.assignedTo = null;
      patch.assignedToName = null;
    } else {
      if (typeof assignedToName !== 'string' || !assignedToName.trim() || assignedToName.length > 120) {
        return { error: 'Assigned user name is invalid' };
      }
      patch.assignedTo = assignedTo;
      patch.assignedToName = assignedToName.trim();
    }
  }
  return { data: patch };
}

export function buildServiceUpdatePatch(input, user, existingService) {
  if (!isRecord(input) || !isRecord(existingService) || !user?.id) {
    return { error: 'Invalid service update', status: 400 };
  }

  const role = getTrustedUserRole(user);
  if (role === 'employee') {
    if (existingService.createdBy !== user.id) return { error: 'You can only edit your own requests', status: 403 };
    return validatePatch(input, REQUEST_FIELDS);
  }

  if (role === 'technician') {
    const keys = Object.keys(input);
    const isClaim = existingService.status === 'pending' &&
      input.status === 'in-progress' && input.assignedTo === user.id &&
      keys.every((field) => CLAIM_FIELDS.has(field));
    if (isClaim) {
      return {
        data: {
          assignedTo: user.id,
          assignedToName: user.user_metadata?.name || user.email || 'Technician',
          status: 'in-progress',
        },
      };
    }
    if (existingService.assignedTo !== user.id) {
      return { error: 'You can only update requests assigned to you', status: 403 };
    }
    const validated = validatePatch(input, TECHNICIAN_FIELDS);
    if (validated.error) return validated;
    if ('status' in validated.data && validated.data.status === 'pending') {
      validated.data.assignedTo = null;
      validated.data.assignedToName = null;
    }
    return validated;
  }

  if (role === 'admin') return validatePatch(input, ADMIN_FIELDS);
  return { error: 'You cannot update service requests', status: 403 };
}
