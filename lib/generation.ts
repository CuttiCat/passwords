import {
  lowercaseAsciiAlphabet,
  numericAsciiAlphabet,
  specialCharactersAsciiAlphabet,
  uppercaseAsciiAlphabet,
} from "@moontalk/text"

/** Длина пароля по умолчанию (16 символов). */
export const defaultPasswordLength = 16

/** Символы для генерации пароля по умолчанию (буквы, цифры, спецсимволы). */
export const defaultPasswordChars = [
  ...lowercaseAsciiAlphabet,
  ...uppercaseAsciiAlphabet,
  ...numericAsciiAlphabet,
  ...specialCharactersAsciiAlphabet,
].join("")

/**
 * Генерирует криптографически случайный пароль длиной length символов.
 * Использует Web Crypto API (getRandomValues), работает в Node.js и браузере.
 *
 * @param length - Длина пароля (по умолчанию defaultPasswordLength)
 * @param chars - Символы для генерации пароля (по умолчанию defaultPasswordChars)
 * @returns Случайный пароль
 */
export function generateRandomPassword(
  length: number = defaultPasswordLength,
  chars: string = defaultPasswordChars
): string {
  const randomValues = new Uint32Array(length)
  globalThis.crypto.getRandomValues(randomValues)
  return Array.from(randomValues, n => chars[n % chars.length]).join("")
}
