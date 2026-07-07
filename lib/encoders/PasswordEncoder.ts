/**
 * Type for encoding and verifying passwords.
 */
export type PasswordEncoder = {
  /**
   * Encodes a password.
   * @param password - Password to encode.
   * @returns Encoded password.
   */
  encode(password: string): Promise<string>

  /**
   * Checks whether a password matches the encoded password.
   * @param password - Password to verify.
   * @param encodedPassword - Encoded password to compare against.
   * @returns true if the password matches the encoded password, false otherwise.
   */
  matches(password: string, encodedPassword: string): Promise<boolean>
}
