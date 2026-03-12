import { test } from "node:test"
import assert from "node:assert"
import { BcryptPasswordEncoder } from "@/encoders/BcryptPasswordEncoder.js"
import { DefaultPasswordEncoder } from "@/encoders/DefaultPasswordEncoder.js"
import { DelegatingPasswordEncoder } from "@/encoders/DelegatingPasswordEncoder.js"
import { PlainTextPasswordEncoder } from "@/encoders/PlainTextPasswordEncoder.js"

test("PlainTextPasswordEncoder encodes password as-is", async () => {
  const encoder = new PlainTextPasswordEncoder()
  const password = "test-password"
  const encoded = await encoder.encode(password)
  assert.strictEqual(encoded, password)
})

test("PlainTextPasswordEncoder matches password correctly", async () => {
  const encoder = new PlainTextPasswordEncoder()
  const password = "test-password"
  const encoded = await encoder.encode(password)
  assert.strictEqual(await encoder.matches(password, encoded), true)
  assert.strictEqual(await encoder.matches("wrong-password", encoded), false)
})

test("BcryptPasswordEncoder encodes password", async () => {
  const encoder = new BcryptPasswordEncoder()
  const password = "test-password"
  const encoded = await encoder.encode(password)
  assert.notStrictEqual(encoded, password)
  assert.strictEqual(typeof encoded, "string")
  assert.ok(encoded.length > 0)
})

test("BcryptPasswordEncoder matches password correctly", async () => {
  const encoder = new BcryptPasswordEncoder()
  const password = "test-password"
  const encoded = await encoder.encode(password)
  assert.strictEqual(await encoder.matches(password, encoded), true)
  assert.strictEqual(await encoder.matches("wrong-password", encoded), false)
})

test("BcryptPasswordEncoder uses custom salt rounds", async () => {
  const encoder = new BcryptPasswordEncoder(12)
  const password = "test-password"
  const encoded = await encoder.encode(password)
  assert.strictEqual(await encoder.matches(password, encoded), true)
})

test("DelegatingPasswordEncoder encodes with encoder name prefix", async () => {
  const plainEncoder = new PlainTextPasswordEncoder()
  const encoder = new DelegatingPasswordEncoder({
    encoders: [["plain", plainEncoder]],
    defaultEncoderName: "plain",
    fallbackEncoder: plainEncoder,
  })
  const password = "test-password"
  const encoded = await encoder.encode(password)
  assert.ok(encoded.startsWith("plain:"))
  assert.strictEqual(encoded.substring(6), password)
})

test("DelegatingPasswordEncoder matches password with encoder name", async () => {
  const plainEncoder = new PlainTextPasswordEncoder()
  const encoder = new DelegatingPasswordEncoder({
    encoders: [["plain", plainEncoder]],
    defaultEncoderName: "plain",
    fallbackEncoder: plainEncoder,
  })
  const password = "test-password"
  const encoded = await encoder.encode(password)
  assert.strictEqual(await encoder.matches(password, encoded), true)
  assert.strictEqual(await encoder.matches("wrong-password", encoded), false)
})

test("DelegatingPasswordEncoder uses fallback encoder when encoder not found", async () => {
  const plainEncoder = new PlainTextPasswordEncoder()
  const encoder = new DelegatingPasswordEncoder({
    encoders: [["plain", plainEncoder]],
    defaultEncoderName: "plain",
    fallbackEncoder: plainEncoder,
    fallbackStrategy: "always",
  })
  const password = "test-password"
  // Используем несуществующий энкодер в закодированном пароле
  const encoded = "unknown:test-password"
  assert.strictEqual(await encoder.matches(password, encoded), true)
})

test("DelegatingPasswordEncoder throws error when encoder not found and strategy is never", async () => {
  const plainEncoder = new PlainTextPasswordEncoder()
  const encoder = new DelegatingPasswordEncoder({
    encoders: [["plain", plainEncoder]],
    defaultEncoderName: "plain",
    fallbackEncoder: plainEncoder,
    fallbackStrategy: "never",
  })
  const password = "test-password"
  const encoded = "unknown:test-password"
  await assert.rejects(
    async () => await encoder.matches(password, encoded),
    /Encoder unknown not found/
  )
})

test("DefaultPasswordEncoder uses plain text in development", async () => {
  const encoder = new DefaultPasswordEncoder({
    isDevelopment: true,
    bcrypt: { saltRounds: 10 },
  })
  const password = "test-password"
  const encoded = await encoder.encode(password)
  assert.ok(encoded.startsWith("plain:"))
  assert.strictEqual(encoded.substring(6), password)
})

test("DefaultPasswordEncoder uses bcrypt in production", async () => {
  const encoder = new DefaultPasswordEncoder({
    isDevelopment: false,
    bcrypt: { saltRounds: 10 },
  })
  const password = "test-password"
  const encoded = await encoder.encode(password)
  assert.ok(encoded.startsWith("bcrypt:"))
  assert.notStrictEqual(encoded.substring(7), password)
  assert.strictEqual(await encoder.matches(password, encoded), true)
})
