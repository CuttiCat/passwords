import {
  lowercaseAsciiAlphabet,
  numericAsciiAlphabet,
  specialCharactersAsciiAlphabet,
  uppercaseAsciiAlphabet,
} from "@cutticat/text"

/** Default password length (16 characters). */
export const defaultPasswordLength = 16

/** Default characters for password generation (letters, digits, special characters). */
export const defaultPasswordChars: string = [
  ...lowercaseAsciiAlphabet,
  ...uppercaseAsciiAlphabet,
  ...numericAsciiAlphabet,
  ...specialCharactersAsciiAlphabet,
].join("")

/**
 * Generates a cryptographically random password of the given length.
 * Uses the Web Crypto API (getRandomValues); works in Node.js and the browser.
 *
 * @param length - Password length (default defaultPasswordLength)
 * @param chars - Characters for password generation (default defaultPasswordChars)
 * @returns A random password
 */
export function generateRandomPassword(
  length: number = defaultPasswordLength,
  chars: string = defaultPasswordChars
): string {
  const randomValues = new Uint32Array(length)
  globalThis.crypto.getRandomValues(randomValues)
  return Array.from(randomValues, n => chars[n % chars.length]).join("")
}
