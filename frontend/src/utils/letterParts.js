// Recognises whether a cover letter already has its own greeting and closing, so the printed letter
// (PrintSheet.jsx and printPdf.js) adds a greeting and a closing only when they are missing. Finnish,
// English and Swedish forms are recognised. letterLanguage tells which of the three the letter is
// written in, and letterLabels gives the fixed texts of the printed letter in that language.

const GREETINGS = {
  en: ['to whom it may concern', 'greetings', 'hello', 'dear', 'hi'],
  sv: ['bästa', 'hej'],
  fi: ['arvoisa', 'terve', 'hyvä', 'hei', 'moi'],
}

const CLOSINGS = {
  en: [
    'kind regards',
    'best regards',
    'warm regards',
    'regards',
    'yours sincerely',
    'yours faithfully',
    'sincerely',
    'best wishes',
  ],
  sv: ['med vänliga hälsningar', 'vänliga hälsningar', 'hälsningar'],
  fi: ['ystävällisin terveisin', 'parhain terveisin', 'ystävällisin', 'terveisin', 'kiittäen'],
}

const LANGUAGES = ['en', 'sv', 'fi']

// \b only knows ASCII letters, so the word boundaries are written with Unicode letter classes:
// "hyvä" ends a word before a space, and "hi" is not found inside "while" or "this".
const NOT_WORD_BEFORE = '(?<![\\p{L}\\p{N}_])'
const NOT_WORD_AFTER = '(?![\\p{L}\\p{N}_])'
const alternatives = (words) => words.map((word) => word.split(' ').join('\\s+')).join('|')

const greetingPattern = (words, flags) => new RegExp(`^(?:${alternatives(words)})${NOT_WORD_AFTER}`, flags)
const closingPattern = (words, flags) =>
  new RegExp(`${NOT_WORD_BEFORE}(?:${alternatives(words)})${NOT_WORD_AFTER}`, flags)

const GREETING = greetingPattern(Object.values(GREETINGS).flat(), 'imu')
const CLOSING = closingPattern(Object.values(CLOSINGS).flat(), 'iu')
const GREETING_BY_LANGUAGE = LANGUAGES.map((language) => [language, greetingPattern(GREETINGS[language], 'imu')])
const CLOSING_BY_LANGUAGE = LANGUAGES.map((language) => [language, closingPattern(CLOSINGS[language], 'iu')])

// True when some line of the letter starts with a greeting word.
export function hasGreeting(text) {
  return GREETING.test(String(text || ''))
}

// True when the letter contains a closing phrase as whole words.
export function hasClosing(text) {
  return CLOSING.test(String(text || ''))
}

// The language whose pattern matches first in the text, or null.
function firstMatch(patterns, text) {
  let found = null
  for (const [language, pattern] of patterns) {
    const index = text.search(pattern)
    if (index >= 0 && (!found || index < found.index)) found = { language, index }
  }
  return found?.language || null
}

// Common short words of each language, counted as whole words. English "I" only counts as a capital
// letter, because the Swedish "i" (in) is written in lower case.
const COMMON_WORDS = {
  en: ['the', 'and', 'to', 'of', 'my', 'in', 'with', 'for', 'am', 'have', 'is', 'a'],
  // Not "en": it is also the Finnish "en" (I do not).
  sv: ['och', 'jag', 'att', 'är', 'för', 'med', 'som', 'har', 'ett', 'det'],
  fi: ['ja', 'olen', 'on', 'että', 'sekä', 'myös', 'minä', 'ole', 'ei', 'oli'],
}
const COMMON_WORD_SETS = Object.fromEntries(LANGUAGES.map((language) => [language, new Set(COMMON_WORDS[language])]))
const WORD = /[\p{L}\p{N}_]+/gu

// 'fi', 'en' or 'sv': the language of the letter's own greeting, otherwise of its own closing,
// otherwise the language with the most common words in the text. A tie or an empty text is Finnish.
export function letterLanguage(text) {
  const value = String(text || '')
  const marked = firstMatch(GREETING_BY_LANGUAGE, value) || firstMatch(CLOSING_BY_LANGUAGE, value)
  if (marked) return marked
  const counts = { en: 0, sv: 0, fi: 0 }
  for (const word of value.match(WORD) || []) {
    if (word === 'I') counts.en += 1
    const lower = word.toLowerCase()
    for (const language of LANGUAGES) if (COMMON_WORD_SETS[language].has(lower)) counts[language] += 1
  }
  const [first, second] = LANGUAGES.map((language) => [language, counts[language]]).sort((a, b) => b[1] - a[1])
  return first[1] > second[1] ? first[0] : 'fi'
}

const LABELS = {
  fi: {
    titlebar: 'HAKUKIRJE',
    role: 'Haettava tehtävä',
    links: 'Linkit',
    website: 'Verkkosivu',
    greeting: 'Hei,',
    closing: 'Ystävällisin terveisin,',
    locale: 'fi-FI',
    filePrefix: 'Hakukirje',
    title: 'Hakukirje',
  },
  en: {
    titlebar: 'COVER LETTER',
    role: 'Position',
    links: 'Links',
    website: 'Website',
    greeting: 'Dear Hiring Team,',
    closing: 'Kind regards,',
    locale: 'en-GB',
    filePrefix: 'Cover_letter',
    title: 'Cover letter',
  },
  sv: {
    titlebar: 'PERSONLIGT BREV',
    role: 'Sökt tjänst',
    links: 'Länkar',
    website: 'Webbplats',
    greeting: 'Hej,',
    closing: 'Med vänliga hälsningar,',
    locale: 'sv-SE',
    filePrefix: 'Personligt_brev',
    title: 'Personligt brev',
  },
}

// The fixed texts of the printed cover letter in the given language (Finnish for any other value).
export function letterLabels(language) {
  return LABELS[language] || LABELS.fi
}
