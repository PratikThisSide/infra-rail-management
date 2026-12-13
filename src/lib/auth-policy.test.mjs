import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildProfileMetadataPatch,
  buildSignupMetadata,
  getTrustedUserRole,
} from './auth-policy.mjs';

test('self-signup always assigns the least-privileged role', () => {
  const metadata = buildSignupMetadata({
    name: 'Rail Employee',
    department: 'Operations',
    phone: '555-0100',
    role: 'admin',
  });

  assert.equal(metadata.app_metadata.role, 'employee');
  assert.equal(metadata.user_metadata.role, undefined);
});

test('authorization ignores user-editable user metadata roles', () => {
  assert.equal(getTrustedUserRole({ user_metadata: { role: 'admin' } }), 'employee');
  assert.equal(getTrustedUserRole({ app_metadata: { role: 'technician' } }), 'technician');
  assert.equal(getTrustedUserRole({ app_metadata: { role: 'owner' } }), 'employee');
});

test('profile updates reject role changes and accept profile fields', () => {
  assert.equal(buildProfileMetadataPatch({ role: 'admin' }), null);
  assert.equal(buildProfileMetadataPatch({ name: 'Updated Name', phone: '555-0101' }).name, 'Updated Name');
});
