import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluatePasswordStrength,
  hashPasswordDemo,
  parseStoredDemoAccounts,
  parseStoredSessionUserId,
  validateAddressForm,
  validateForgotPasswordForm,
  validateLoginForm,
  validateProfileForm,
  validateResetPasswordForm,
  validateSignupForm,
  verifyPasswordDemo,
} from './auth';

test('validateLoginForm enforces valid email and non-empty password', () => {
  const empty = validateLoginForm('', '');
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.password);

  const badEmail = validateLoginForm('not-an-email', 'Secret123');
  assert.equal(badEmail.valid, false);
  assert.ok(badEmail.errors.email);
  assert.equal(badEmail.errors.password, undefined);

  const ok = validateLoginForm('clara@example.com', 'Secret123');
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});
});

test('validateSignupForm enforces names, email, password strength, matching confirmation, and terms', () => {
  const empty = validateSignupForm({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.firstName);
  assert.ok(empty.errors.lastName);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.password);
  assert.ok(empty.errors.confirmPassword);
  assert.ok(empty.errors.acceptedTerms);

  const weakAndMismatch = validateSignupForm({
    firstName: 'Clara',
    lastName: 'Holloway',
    email: 'clara@example.com',
    password: 'short',
    confirmPassword: 'other',
    acceptedTerms: true,
  });
  assert.equal(weakAndMismatch.valid, false);
  assert.ok(weakAndMismatch.errors.password);
  assert.ok(weakAndMismatch.errors.confirmPassword);

  const valid = validateSignupForm({
    firstName: 'Clara',
    lastName: 'Holloway',
    email: 'clara@example.com',
    password: 'LondonStyle26',
    confirmPassword: 'LondonStyle26',
    acceptedTerms: true,
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('forgot and reset password validators enforce email and strong matching passwords', () => {
  assert.equal(validateForgotPasswordForm('').valid, false);
  assert.equal(validateForgotPasswordForm('bad-email').valid, false);
  assert.equal(validateForgotPasswordForm('client@example.com').valid, true);

  assert.equal(evaluatePasswordStrength('onlyletters').valid, false);
  assert.equal(evaluatePasswordStrength('12345678').valid, false);
  assert.equal(evaluatePasswordStrength('Atelier2026').valid, true);

  const mismatch = validateResetPasswordForm('Atelier2026', 'Different2026');
  assert.equal(mismatch.valid, false);
  assert.ok(mismatch.errors.confirmPassword);

  const validReset = validateResetPasswordForm('Atelier2026', 'Atelier2026');
  assert.equal(validReset.valid, true);
});

test('profile and address validators catch missing fields and malformed phone numbers', () => {
  assert.equal(validateProfileForm({ firstName: 'A', lastName: 'B', phone: 'bad' }).valid, false);
  assert.equal(
    validateProfileForm({ firstName: 'Clara', lastName: 'Holloway', phone: '+44 20 7946 0821' })
      .valid,
    true
  );

  const missingAddr = validateAddressForm({
    label: '',
    recipient: '',
    line1: '',
    city: '',
    postcode: '',
    country: '',
  });
  assert.equal(missingAddr.valid, false);
  assert.equal(Object.keys(missingAddr.errors).length, 6);

  const okAddr = validateAddressForm({
    label: 'Home',
    recipient: 'Clara Holloway',
    line1: '24 Devonshire Place',
    city: 'London',
    postcode: 'W1G 6HP',
    country: 'United Kingdom',
  });
  assert.equal(okAddr.valid, true);
});

test('PBKDF2 demo password hashing never exposes plaintext and verifies salted hashes accurately', async () => {
  const secret = 'MayfairWool26';
  const hashA = await hashPasswordDemo(secret);
  const hashB = await hashPasswordDemo(secret);

  assert.notEqual(hashA.saltHex, hashB.saltHex);
  assert.notEqual(hashA.digestHex, hashB.digestHex);
  assert.equal(hashA.digestHex.includes(secret), false);

  assert.equal(await verifyPasswordDemo(secret, hashA.saltHex, hashA.digestHex), true);
  assert.equal(await verifyPasswordDemo('WrongPass99', hashA.saltHex, hashA.digestHex), false);
});

test('demo auth storage parsers safely ignore malformed payloads', () => {
  assert.deepEqual(parseStoredDemoAccounts(null), []);
  assert.deepEqual(parseStoredDemoAccounts('{invalid-json'), []);
  assert.deepEqual(parseStoredDemoAccounts('[{"profile":{"id":123}}]'), []);
  assert.equal(parseStoredSessionUserId(null), null);
  assert.equal(parseStoredSessionUserId('{broken'), null);
  assert.equal(parseStoredSessionUserId('{"userId":"demo-client-001"}'), 'demo-client-001');
});
