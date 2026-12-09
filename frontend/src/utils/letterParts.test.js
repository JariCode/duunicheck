// Run with: node --test src/utils (in the frontend folder)
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { hasClosing, hasGreeting } from './letterParts.js'

const both = (text) => [hasGreeting(text), hasClosing(text)]

test('recognises an English greeting and closing', () => {
  assert.deepEqual(both('Dear Hiring Team,\n\nI am applying for the role.\n\nKind regards,\nMatti'), [true, true])
  assert.deepEqual(both('Hi Anna,\nI am applying for the role.\nBest regards,'), [true, true])
  assert.deepEqual(both('Hello,\nI am applying for the role.\nSincerely,'), [true, true])
  assert.deepEqual(both('To whom it may concern,\nI am applying for the role.\nYours faithfully,'), [true, true])
})

test('recognises a Finnish greeting and closing', () => {
  assert.deepEqual(both('Hei,\nHaen tehtävää.\nYstävällisin terveisin,'), [true, true])
  assert.deepEqual(both('Hyvä rekrytoija,\nHaen tehtävää.\nTerveisin,'), [true, true])
})

test('recognises a Swedish greeting and closing', () => {
  assert.deepEqual(both('Hej,\nJag söker tjänsten.\nMed vänliga hälsningar,'), [true, true])
})

test('does not find greeting or closing words inside other words', () => {
  const text =
    'I have built web apps for five years, and while doing this I learned a lot.\n' +
    'Some of this work was done with regard to accessibility.'
  assert.deepEqual(both(text), [false, false])
})

test('an empty letter has no greeting or closing', () => {
  assert.deepEqual(both(''), [false, false])
  assert.deepEqual(both(undefined), [false, false])
})
