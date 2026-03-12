/**
 * Тип для кодирования и проверки паролей.
 */
export type PasswordEncoder = {
  /**
   * Кодирует пароль.
   * @param password - Пароль для кодирования.
   * @returns Закодированный пароль.
   */
  encode(password: string): Promise<string>

  /**
   * Проверяет, соответствует ли пароль закодированному паролю.
   * @param password - Пароль для проверки.
   * @param encodedPassword - Закодированный пароль для сравнения.
   * @returns true, если пароль соответствует закодированному паролю, false в противном случае.
   */
  matches(password: string, encodedPassword: string): Promise<boolean>
}
