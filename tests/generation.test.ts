import assert from "node:assert/strict"
import { test } from "node:test"
import {
  defaultPasswordChars,
  defaultPasswordLength,
  generateRandomPassword,
} from "#/generation.ts"

test("generateRandomPassword generates password of correct length", () => {
  const password = generateRandomPassword(10)
  assert.strictEqual(password.length, 10)
})

test("generateRandomPassword uses default length", () => {
  const password = generateRandomPassword()
  assert.strictEqual(password.length, defaultPasswordLength)
})

test("generateRandomPassword uses custom characters", () => {
  const password = generateRandomPassword(10, "abc")
  assert.ok(/^[abc]{10}$/.test(password))
})

test("generateRandomPassword uses default characters", () => {
  const password = generateRandomPassword(100)
  for (const char of password) {
    assert.ok(defaultPasswordChars.includes(char), `Character ${char} should be in default chars`)
  }
})

test("defaultPasswordChars contains expected character sets", () => {
  assert.ok(defaultPasswordChars.length > 0)
  // Verify at least one lowercase letter is present
  assert.ok(/[a-z]/.test(defaultPasswordChars))
  // Verify at least one uppercase letter is present
  assert.ok(/[A-Z]/.test(defaultPasswordChars))
  // Verify at least one digit is present
  assert.ok(/[0-9]/.test(defaultPasswordChars))
})
