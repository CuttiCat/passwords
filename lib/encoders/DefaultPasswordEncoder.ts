import type { DeepReadonly, FullyUndefinable } from "@moontalk/types"
import { BcryptPasswordEncoder } from "./BcryptPasswordEncoder.js"
import { DelegatingPasswordEncoder } from "./DelegatingPasswordEncoder.js"
import { PlainTextPasswordEncoder } from "./PlainTextPasswordEncoder.js"

/** Опции кодировщика паролей по умолчанию. */
export type DefaultPasswordEncoderOptions = FullyUndefinable<{
  /** Режим разработки: true — plain text, false — bcrypt. */
  isDevelopment: boolean
  /** Настройки bcrypt (опционально). */
  bcrypt: FullyUndefinable<{
    /** Число раундов соли для bcrypt. */
    saltRounds: number
  }>
}>

/**
 * Кодировщик паролей по умолчанию.
 * В режиме development использует plain text кодировщик, в production — bcrypt.
 */
export class DefaultPasswordEncoder extends DelegatingPasswordEncoder {
  /**
   * @param options - Опции кодировщика (isDevelopment, bcrypt).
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
