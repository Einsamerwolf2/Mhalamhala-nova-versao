export function selectedLyrics(text: string, start: number, end: number): string {
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end > text.length || start >= end) return ''
  return text.slice(start, end)
}

export function lyricShareMessage(selected: string): string {
  return `${selected}\n\nMhalamhala`
}
