import assert from 'node:assert/strict'
import { it } from 'node:test'
import { fileURLToPath } from 'node:url'
import markdownit from 'markdown-it'
import { generateTests } from './helpers.mjs'

import cjk_breaks from '../index.mjs'

const md = markdownit().use(cjk_breaks)
generateTests(fileURLToPath(new URL('fixtures/cjk_breaks.txt', import.meta.url)), md)

it('scans runs of softbreaks and inline code in linear time', () => {
  function countReads (lines) {
    const md = markdownit().use(cjk_breaks)
    let reads = 0

    // Count token lookups instead of relying on wall-clock time.
    md.core.ruler.before('cjk_breaks', 'count_reads', state => {
      const inline = state.tokens[0]
      inline.children = new Proxy(inline.children, {
        get (tokens, key) {
          reads++
          return tokens[key]
        }
      })
    })

    md.parseInline('`a`\n'.repeat(lines), {})
    return reads
  }

  assert.ok(countReads(128) < 3 * countReads(64))
})
