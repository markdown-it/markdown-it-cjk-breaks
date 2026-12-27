import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import markdownit from 'markdown-it'
import { generateTests } from './helpers.mjs'

import cjk_breaks from '../index.mjs'

const md = markdownit().use(cjk_breaks)
generateTests(fileURLToPath(new URL('fixtures/cjk_breaks.txt', import.meta.url)), md)

describe('Pathological', () => {
  it('many softbreaks without text tokens', () => {
    const start = performance.now()
    md.render('`a`\n'.repeat(100000))
    assert.ok(performance.now() - start < 5000)
  })
})
