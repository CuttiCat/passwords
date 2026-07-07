import bcrypt from "bcryptjs"
import type { PasswordEncoder } from "./PasswordEncoder.js"

/**
 * Password encoder that uses bcrypt to encode and verify passwords.
 */
export class BcryptPasswordEncoder implements PasswordEncoder {
  // Constants

  /** Default number of salt rounds (10). */
  static readonly defaultSaltRounds = 10

  // Constructor

  /**
   * @param saltRounds - Number of bcrypt rounds (default 10). Higher values are more secure but slower.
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
