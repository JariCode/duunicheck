// Recognises whether a cover letter already has its own greeting and closing, so the printed letter
// (PrintSheet.jsx and printPdf.js) adds the Finnish "Hei," and "Ystävällisin terveisin," only when
// they are missing. Finnish, English and Swedish forms are recognised.

const GREETINGS = ['to whom it may concern', 'greetings', 'arvoisa', 'hello', 'terve', 'bästa', 'dear', 'hyvä', 'hei', 'moi', 'hej', 'hi']

const CLOSINGS = [
  'ystävällisin terveisin',
  'parhain terveisin',
  'ystävällisin',
  'terveisin',
  'kiittäen',
  'kind regards',
  'best regards',
  'warm regards',
  'regards',
  'yours sincerely',
  'yours faithfully',
  'sincerely',
  'best wishes',
  'med vänliga hälsningar',
  'vänliga hälsningar',
  'hälsningar',
]

// \b only knows ASCII letters, so the word boundaries are written with Unicode letter classes:
// "hyvä" ends a word before a space, and "hi" is not found inside "while" or "this".
const NOT_WORD_BEFORE = '(?<![\\p{L}\\p{N}_])'
const NOT_WORD_AFTER = '(?![\\p{L}\\p{N}_])'
const alternatives = (words) => words.map((word) => word.split(' ').join('\\s+')).join('|')

const GREETING = new RegExp(`^(?:${alternatives(GREETINGS)})${NOT_WORD_AFTER}`, 'imu')
const CLOSING = new RegExp(`${NOT_WORD_BEFORE}(?:${alternatives(CLOSINGS)})${NOT_WORD_AFTER}`, 'iu')

// True when some line of the letter starts with a greeting word.
export function hasGreeting(text) {
  return GREETING.test(String(text || ''))
}

// True when the letter contains a closing phrase as whole words.
export function hasClosing(text) {
  return CLOSING.test(String(text || ''))
}
