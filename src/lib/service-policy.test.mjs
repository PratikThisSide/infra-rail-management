import test from 'node:test';
import assert from 'node:assert/strict';
import { buildServiceCreateData, buildServiceUpdatePatch } from './service-policy.mjs';

const validRequest = {
  applianceName: 'Office printer',
  applianceCategory: 'Printer',
  location: 'Floor 2',
  description: 'Paper feed is jammed',
  priority: 'medium',
};

test('creates only validated request fields and rejects forged metadata', () => {
  assert.deepEqual(buildServiceCreateData(validRequest), { data: validRequest });
  assert.match(buildServiceCreateData({ ...validRequest, createdBy: 'attacker' }).error, /unsupported/);
  assert.match(buildServiceCreateData({ ...validRequest, priority: 'urgent' }).error, /Priority/);
  assert.match(buildServiceCreateData({ ...validRequest, description: '  ' }).error, /Description/);
});

test('employees can edit their own request details but cannot change ownership or status', () => {
  const employee = { id: 'employee-1', app_metadata: { role: 'employee' } };
  const ownRequest = { createdBy: employee.id, status: 'pending' };
  assert.deepEqual(buildServiceUpdatePatch({ location: 'Floor 3' }, employee, ownRequest), {
    data: { location: 'Floor 3' },
  });
  assert.equal(buildServiceUpdatePatch({ status: 'completed' }, employee, ownRequest).error, 'Request contains unsupported fields');
  assert.equal(buildServiceUpdatePatch({ createdBy: 'other' }, employee, ownRequest).error, 'Request contains unsupported fields');
  assert.equal(buildServiceUpdatePatch({ location: 'Floor 3' }, employee, { createdBy: 'other' }).status, 403);
});

test('technicians can claim pending work only for themselves', () => {
  const technician = { id: 'tech-1', email: 'tech@example.test', user_metadata: { name: 'Taylor' }, app_metadata: { role: 'technician' } };
  const pending = { status: 'pending', assignedTo: null };
  assert.deepEqual(buildServiceUpdatePatch({ assignedTo: technician.id, assignedToName: 'Forged', status: 'in-progress' }, technician, pending), {
    data: { assignedTo: technician.id, assignedToName: 'Taylor', status: 'in-progress' },
  });
  assert.equal(buildServiceUpdatePatch({ assignedTo: 'other', status: 'in-progress' }, technician, pending).status, 403);
});

test('technicians cannot update unassigned work or alter protected request fields', () => {
  const technician = { id: 'tech-1', app_metadata: { role: 'technician' } };
  const assigned = { status: 'in-progress', assignedTo: technician.id };
  assert.deepEqual(buildServiceUpdatePatch({ status: 'completed' }, technician, assigned), { data: { status: 'completed' } });
  assert.equal(buildServiceUpdatePatch({ priority: 'high' }, technician, assigned).error, 'Request contains unsupported fields');
  assert.equal(buildServiceUpdatePatch({ status: 'completed' }, technician, { status: 'in-progress', assignedTo: 'other' }).status, 403);
});

test('admins can update allowed operational fields but not record identity', () => {
  const admin = { id: 'admin-1', app_metadata: { role: 'admin' } };
  const service = { createdBy: 'employee-1' };
  assert.deepEqual(buildServiceUpdatePatch({ priority: 'high', status: 'cancelled' }, admin, service), {
    data: { priority: 'high', status: 'cancelled' },
  });
  assert.equal(buildServiceUpdatePatch({ id: 'replacement' }, admin, service).error, 'Request contains unsupported fields');
});
