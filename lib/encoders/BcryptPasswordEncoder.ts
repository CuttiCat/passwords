import bcrypt from "bcryptjs"
import type { PasswordEncoder } from "./PasswordEncoder.js"

/**
 * Кодировщик паролей, использующий bcrypt для кодирования и проверки паролей.
 */
export class BcryptPasswordEncoder implements PasswordEncoder {
  // Constants

  /** Число раундов соли по умолчанию (10). */
  static readonly defaultSaltRounds = 10

  // Constructor

  /**
   * @param saltRounds - Число раундов bcrypt (по умолчанию 10). Большее значение — надёжнее, но медленнее.
   */
  constructor(readonly saltRounds: number = BcryptPasswordEncoder.defaultSaltRounds) {}

  // Methods

  async encode(password: string): Promise<string> {
    return await bcrypt.hash(password, this.saltRounds)
  }

  async matches(password: string, encodedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, encodedPassword)
  }
}
