// Run with: node --test src/utils (in the frontend folder)
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { displayUrl, safeHttpUrl } from '../utils.js'

test('drops the trailing slash the browser adds after a bare domain', () => {
  assert.equal(displayUrl(safeHttpUrl('https://jaricode.fi')), 'jaricode.fi')
  assert.equal(displayUrl('http://example.com/'), 'example.com')
})

test('keeps the path and query', () => {
  assert.equal(displayUrl('https://github.com/JariCode'), 'github.com/JariCode')
  assert.equal(
    displayUrl('https://fi.linkedin.com/in/matti-meikalainen/'),
    'fi.linkedin.com/in/matti-meikalainen',
  )
  assert.equal(displayUrl('https://example.com/portfolio?tab=1'), 'example.com/portfolio?tab=1')
})

test('returns an empty string for missing values', () => {
  assert.equal(displayUrl(''), '')
  assert.equal(displayUrl(undefined), '')
})
