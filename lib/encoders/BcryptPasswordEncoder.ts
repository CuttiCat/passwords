import bcrypt from "bcryptjs"
import type { PasswordEncoder } from "./PasswordEncoder.ts"

/**
 * Password encoder that uses bcrypt to encode and verify passwords.
 */
export class BcryptPasswordEncoder implements PasswordEncoder {
  // Constants

  /** Default number of salt rounds (10). */
  static readonly defaultSaltRounds = 10

  // Fields

  /** Number of bcrypt rounds. */
  readonly saltRounds: number

  // Constructor

  /**
   * @param saltRounds - Number of bcrypt rounds (default 10). Higher values are more secure but slower.
   */
  constructor(saltRounds: number = BcryptPasswordEncoder.defaultSaltRounds) {
    this.saltRounds = saltRounds
  }

  // Methods

  async encode(password: string): Promise<string> {
    return await bcrypt.hash(password, this.saltRounds)
  }

  async matches(password: string, encodedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, encodedPassword)
  }
}
