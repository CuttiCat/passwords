import type { PasswordEncoder } from "./PasswordEncoder.js"

/**
 * Password encoder that stores passwords in plain text (without encoding).
 * For development use only.
 */
export class PlainTextPasswordEncoder implements PasswordEncoder {
  // Methods

  // - Public

  async encode(password: string): Promise<string> {
    return password
  }

  async matches(password: string, encodedPassword: string): Promise<boolean> {
    return password === encodedPassword
  }
}
