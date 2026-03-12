import type { PasswordEncoder } from "./PasswordEncoder.js"

/**
 * Кодировщик паролей, который хранит пароли в открытом виде (без кодирования).
 * Используется только для разработки.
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
