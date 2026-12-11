export interface Stanza {
  number: number
  lyrics: string
  chorded?: string // same text with [chord] markers; unverified until musicReviewed
  isRefrain: boolean
}

export interface HymnMusic {
  key?: string
  bpm?: number
  timeSignature?: string
  rhythm?: string
  reviewed: boolean
}

export interface Hymn {
  id: string
  number: number
  printedNumber?: number // set when the PDF number was a typo and was corrected
  title: string
  titleDerived?: boolean // PDF has no printed title; first lyric line used
  language?: 'ts' | 'pt' | 'en'
  section?: string
  sourcePages?: number[]
  author?: string
  sourceReference?: string
  reviewStatus: 'pending' | 'needs_review' | 'reviewed'
  references: string[]
  stanzas: Stanza[]
  music?: HymnMusic
}

export interface Catalogue {
  catalogueVersion: string
  hymns: Hymn[]
}

export interface Settings {
  theme: 'system' | 'light' | 'dark'
  fontSize: number
  showChords: boolean
  chordMode: 'simple' | 'full'
  bibleView: 'list' | 'grid'
}
