import type { FullyUndefinable } from "@cutticat/types"
import type { PasswordEncoder } from "./PasswordEncoder.ts"

/** Delegating password encoder options. */
export type DelegatingPasswordEncoderOptions = FullyUndefinable<{
  /** Map or array of [name, encoder] pairs. */
  encoders: Map<string, PasswordEncoder> | [string, PasswordEncoder][]
  /** Default encoder name. */
  defaultEncoderName: string
  /** Fallback encoder when the primary one is unavailable. */
  fallbackEncoder: PasswordEncoder
  /** Strategy for using the fallback encoder. */
  fallbackStrategy: DelegatingPasswordEncoderFallbackStrategy
}>

/**
 * Strategy for using the fallback encoder when the primary one is unavailable.
 *
 * - **always** — always use the fallback encoder
 * - **unnamed** — use the fallback when no encoder name is specified in the encoded password
 * - **never** — throw an error when the encoder name is missing or not found
 */
export type DelegatingPasswordEncoderFallbackStrategy = "always" | "unnamed" | "never"

/**
 * Password encoder that delegates to another encoder based on the encoder name.
 * Supports multiple encoding algorithms and a fallback strategy.
 */
export class DelegatingPasswordEncoder implements PasswordEncoder {
  // Constants

  /** Default strategy: always use the fallback encoder. */
  static readonly defaultFallbackStrategy: DelegatingPasswordEncoderFallbackStrategy = "always"

  // Fields

  encoders: Map<string, PasswordEncoder> = new Map()
  defaultEncoderName: string | undefined = undefined
  fallbackEncoder: PasswordEncoder | undefined = undefined
  fallbackStrategy: DelegatingPasswordEncoderFallbackStrategy = "always"

  // Constructor

  /**
   * @param options - Delegating encoder options (optional).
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
