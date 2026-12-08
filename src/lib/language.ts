import type { Hymn } from './types'

export type Language = NonNullable<Hymn['language']>

export const LANGUAGE_LABEL: Record<Language, string> = {
  ts: 'Xitsonga',
  pt: 'Português',
  en: 'English',
}
