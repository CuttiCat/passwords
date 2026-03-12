import type { FullyUndefinable } from "@moontalk/types"
import type { PasswordEncoder } from "./PasswordEncoder.js"

/** Опции делегирующего кодировщика паролей. */
export type DelegatingPasswordEncoderOptions = FullyUndefinable<{
  /** Карта или массив пар [имя, кодировщик]. */
  encoders: Map<string, PasswordEncoder> | [string, PasswordEncoder][]
  /** Имя кодировщика по умолчанию. */
  defaultEncoderName: string
  /** Резервный кодировщик при отсутствии основного. */
  fallbackEncoder: PasswordEncoder
  /** Стратегия использования резервного кодировщика. */
  fallbackStrategy: DelegatingPasswordEncoderFallbackStrategy
}>

/**
 * Стратегия использования резервного кодировщика, когда основной недоступен.
 *
 * - **always** — всегда использовать резервный кодировщик
 * - **unnamed** — использовать резервный, если имя кодировщика не указано в закодированном пароле
 * - **never** — выбрасывать ошибку, если имя кодировщика не указано или не найдено
 */
export type DelegatingPasswordEncoderFallbackStrategy = "always" | "unnamed" | "never"

/**
 * Кодировщик паролей, который делегирует работу другому кодировщику в зависимости от имени кодировщика.
 * Поддерживает несколько алгоритмов кодирования и стратегию fallback.
 */
export class DelegatingPasswordEncoder implements PasswordEncoder {
  // Constants

  /** Стратегия по умолчанию: всегда использовать резервный кодировщик. */
  static readonly defaultFallbackStrategy: DelegatingPasswordEncoderFallbackStrategy = "always"

  // Fields

  encoders: Map<string, PasswordEncoder> = new Map()
  defaultEncoderName: string | undefined = undefined
  fallbackEncoder: PasswordEncoder | undefined = undefined
  fallbackStrategy: DelegatingPasswordEncoderFallbackStrategy = "always"

  // Constructor

  /**
   * @param options - Опции делегирующего кодировщика (опционально).
   */
  constructor(options: Readonly<DelegatingPasswordEncoderOptions> = {}) {
    const encoders = options.encoders ?? []
    if (encoders instanceof Map) {
      this.encoders = new Map(encoders as Map<string, PasswordEncoder>)
    } else {
      this.encoders = new Map(encoders as [string, PasswordEncoder][])
    }
    this.defaultEncoderName = options.defaultEncoderName
    this.fallbackEncoder = options.fallbackEncoder
    this.fallbackStrategy =
      options.fallbackStrategy ?? DelegatingPasswordEncoder.defaultFallbackStrategy
  }

  // Methods

  // - Public

  async encode(password: string): Promise<string> {
    const { encoder, encoderName } = this._getEncoder()
    const encodedPassword = await encoder.encode(password)

    return encoderName != null ? `${encoderName}:${encodedPassword}` : encodedPassword
  }

  async matches(password: string, encodedPassword: string): Promise<boolean> {
    const { encoderName, encodedPasswordValue } =
      this._splitEncoderNameAndEncodedPassword(encodedPassword)
    const { encoder } = this._getEncoder(encoderName)

    return await encoder.matches(password, encodedPasswordValue)
  }

  // - Private

  private _getEncoder(encoderName: string | undefined = this.defaultEncoderName): {
    encoder: PasswordEncoder
    encoderName: string | undefined
  } {
    if (encoderName == null) {
      if (this.fallbackStrategy === "never") throw new Error("No encoder name provided")
      if (this.fallbackEncoder == null) throw new Error("No fallback encoder provided")

      return { encoder: this.fallbackEncoder, encoderName: undefined }
    }

    const encoder = this.encoders.get(encoderName)

    if (encoder == null) {
      if (this.fallbackStrategy !== "always") throw new Error(`Encoder ${encoderName} not found`)
      if (this.fallbackEncoder == null) throw new Error("No fallback encoder provided")

      return { encoder: this.fallbackEncoder, encoderName: undefined }
    }

    return { encoder, encoderName }
  }

  private _splitEncoderNameAndEncodedPassword(encodedPassword: string): {
    encoderName: string | undefined
    encodedPasswordValue: string
  } {
    const colonIndex = encodedPassword.indexOf(":")
    const encoderName = colonIndex >= 0 ? encodedPassword.substring(0, colonIndex) : undefined
    const encodedPasswordValue =
      colonIndex >= 0 ? encodedPassword.substring(colonIndex + 1) : encodedPassword

    return { encoderName, encodedPasswordValue }
  }
}
