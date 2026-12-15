// Run with: node --test src/utils (in the frontend folder)
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { hasClosing, hasGreeting, letterLabels, letterLanguage } from './letterParts.js'
import { pdfFileName } from './printFileName.js'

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

test('a letter with its own greeting and closing is in their language', () => {
  assert.equal(letterLanguage('Dear Hiring Team,\n\nI am applying for the role.\n\nKind regards,\nMatti'), 'en')
  assert.equal(letterLanguage('Hej,\n\nJag söker tjänsten.\n\nMed vänliga hälsningar,\nMatti'), 'sv')
  assert.equal(letterLanguage('Hei,\n\nHaen tehtävää.\n\nYstävällisin terveisin,\nMatti'), 'fi')
})

test('a letter without greeting and closing is in the language of its common words', () => {
  assert.equal(
    letterLanguage(
      'I am applying for the Tester position at ROBOT Oy. I have five years of experience in test automation, ' +
        'and I enjoy working with developers to improve the quality of the product.',
    ),
    'en',
  )
  assert.equal(
    letterLanguage(
      'Haen testaajan tehtävää yrityksessä ROBOT Oy. Olen työskennellyt testiautomaation parissa viisi vuotta, ' +
        'ja minulla on kokemusta myös manuaalitestauksesta sekä tiimityöstä.',
    ),
    'fi',
  )
})

test('an empty letter is Finnish', () => {
  assert.equal(letterLanguage(''), 'fi')
  assert.equal(letterLanguage(undefined), 'fi')
})

test('letterLabels gives every fixed text for each language', () => {
  const fields = ['titlebar', 'role', 'links', 'website', 'greeting', 'closing', 'locale', 'filePrefix', 'title']
  for (const language of ['fi', 'en', 'sv']) {
    const labels = letterLabels(language)
    assert.deepEqual(Object.keys(labels).sort(), [...fields].sort())
    for (const field of fields) assert.ok(labels[field], `${language}.${field}`)
  }
  assert.equal(letterLabels('fi').titlebar, 'HAKUKIRJE')
  assert.equal(letterLabels('en').titlebar, 'COVER LETTER')
  assert.equal(letterLabels('sv').titlebar, 'PERSONLIGT BREV')
  assert.deepEqual(letterLabels('de'), letterLabels('fi'))
})

test('the file name of a printed cover letter follows the language of the letter', () => {
  const job = { company: 'ROBOT Oy', role: 'Tester' }
  const cv = { fullName: 'Matti Meikäläinen' }
  assert.equal(
    pdfFileName({ kind: 'application', job, cv, body: 'Dear Hiring Team,\n\nI am applying for the role.\n\nKind regards,' }),
    'Cover_letter_ROBOT_Oy_Tester.pdf',
  )
  assert.equal(
    pdfFileName({ kind: 'application', job, cv, body: 'Hei,\n\nHaen tehtävää.\n\nYstävällisin terveisin,' }),
    'Hakukirje_ROBOT_Oy_Tester.pdf',
  )
  assert.equal(pdfFileName({ kind: 'application', job: {}, cv, body: '' }), 'Hakukirje_Matti_Meikäläinen.pdf')
})
