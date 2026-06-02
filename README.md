# @cutticat/passwords

Библиотека кодирования и генерации паролей в проекте CuttiCat.

## Содержание

- [Обзор](#обзор)
- [Установка](#установка)
- [Быстрый старт](#быстрый-старт)
- [API](#api)
- [Документация](#документация)
- [Требования](#требования)

## Обзор

Библиотека предоставляет кодировщики паролей (PlainText, Bcrypt, DelegatingPasswordEncoder, DefaultPasswordEncoder) и функцию генерации случайных паролей. Использует типы из `@cutticat/types` и алфавиты из `@cutticat/text`.

## Установка

```bash
pnpm i @cutticat/passwords
```

## Быстрый старт

```typescript
import {
  BcryptPasswordEncoder,
  DefaultPasswordEncoder,
  generateRandomPassword,
  PlainTextPasswordEncoder,
} from "@cutticat/passwords"

// Генерация пароля
const password = generateRandomPassword(16)

// Bcrypt-кодирование
const encoder = new BcryptPasswordEncoder()
const encoded = await encoder.encode(password)
const matches = await encoder.matches(password, encoded) // true

// Default encoder (plain в dev, bcrypt в prod)
const defaultEncoder = new DefaultPasswordEncoder({ isDevelopment: false })
const hash = await defaultEncoder.encode(password)
```

## API

### Generation

- `generateRandomPassword(length?, chars?)` — генерирует случайный пароль
- `defaultPasswordLength` — длина по умолчанию (16)
- `defaultPasswordChars` — символы по умолчанию (буквы, цифры, спецсимволы)

### Encoders

- `PasswordEncoder` — интерфейс кодировщика (encode, matches)
- `PlainTextPasswordEncoder` — пароли в открытом виде (только для dev)
- `BcryptPasswordEncoder` — bcrypt-кодирование
- `DelegatingPasswordEncoder` — делегирует выбранному кодировщику
- `DefaultPasswordEncoder` — plain в dev, bcrypt в prod
- `DefaultPasswordEncoderOptions` — опции: isDevelopment, bcrypt.saltRounds
- `DelegatingPasswordEncoderOptions` — encoders, defaultEncoderName, fallbackEncoder, fallbackStrategy

## Документация

Подробная документация:

- [Структура проекта](documents/STRUCTURE.md)
- [Скрипты](documents/SCRIPTS.md)
- [Руководство по стилю](documents/STYLE_GUIDE.md)

Полная документация API доступна в JSDoc-комментариях. Используйте автодополнение IDE для просмотра.

## Требования

- Node.js >= 22.0.0
- pnpm >= 10.17.0
- TypeScript >= 5.9.0
