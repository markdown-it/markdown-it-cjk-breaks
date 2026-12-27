import { fileURLToPath } from 'node:url'
import markdownit from 'markdown-it'
import { generateTests } from './helpers.mjs'

import cjk_breaks from '../index.mjs'

const md = markdownit().use(cjk_breaks)
generateTests(fileURLToPath(new URL('fixtures/cjk_breaks.txt', import.meta.url)), md)
