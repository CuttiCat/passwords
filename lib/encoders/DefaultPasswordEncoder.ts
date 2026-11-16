import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { BcryptPasswordEncoder } from "./BcryptPasswordEncoder.ts"
import { DelegatingPasswordEncoder } from "./DelegatingPasswordEncoder.ts"
import { PlainTextPasswordEncoder } from "./PlainTextPasswordEncoder.ts"

/** Default password encoder options. */
export type DefaultPasswordEncoderOptions = FullyUndefinable<{
  /** Development mode: true — plain text, false — bcrypt. */
  isDevelopment: boolean
  /** Bcrypt settings (optional). */
  bcrypt: FullyUndefinable<{
    /** Number of salt rounds for bcrypt. */
    saltRounds: number
  }>
}>

/**
 * Default password encoder.
 * Uses the plain text encoder in development mode and bcrypt in production.
 */
export class DefaultPasswordEncoder extends DelegatingPasswordEncoder {
  /**
   * @param options - Encoder options (isDevelopment, bcrypt).
   */
  constructor({
    isDevelopment,
    bcrypt: bcryptOptions,
  }: DeepReadonly<DefaultPasswordEncoderOptions>) {
    const plain = {
      name: "plain",
      encoder: new PlainTextPasswordEncoder(),
    }

    const bcrypt = {
      name: "bcrypt",
      encoder: new BcryptPasswordEncoder(
        bcryptOptions?.saltRounds ?? BcryptPasswordEncoder.defaultSaltRounds
      ),
    }

    super({
      encoders: [
        [plain.name, plain.encoder],
        [bcrypt.name, bcrypt.encoder],
      ],
      defaultEncoderName: isDevelopment ? plain.name : bcrypt.name,
      fallbackEncoder: isDevelopment ? plain.encoder : bcrypt.encoder,
      fallbackStrategy: "always",
    })
  }
}
