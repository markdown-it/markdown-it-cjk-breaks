import { eastAsianWidthType } from 'get-east-asian-width'

function is_surrogate (c1, c2) {
  return c1 >= 0xD800 && c1 <= 0xDBFF && c2 >= 0xDC00 && c2 <= 0xDFFF
}

function is_hangul (c) {
  // require('unicode-10.0.0/Script/Hangul/regex')
  // eslint-disable-next-line no-misleading-character-class
  return /[\u1100-\u11FF\u302E\u302F\u3131-\u318E\u3200-\u321E\u3260-\u327E\uA960-\uA97C\uAC00-\uD7A3\uD7B0-\uD7C6\uD7CB-\uD7FB\uFFA0-\uFFBE\uFFC2-\uFFC7\uFFCA-\uFFCF\uFFD2-\uFFD7\uFFDA-\uFFDC]/.test(c)
}

function process_inlines (tokens) {
  let last, next
  let nextText = 0

  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type !== 'softbreak') continue

    // Find the surrounding characters once per gap between text tokens.
    if (i >= nextText) {
      let prevText = i - 1
      while (prevText >= 0 && tokens[prevText].type !== 'text') prevText--

      nextText = i + 1
      while (nextText < tokens.length && tokens[nextText].type !== 'text') nextText++

      const left = prevText >= 0 ? tokens[prevText].content : ''
      const right = nextText < tokens.length ? tokens[nextText].content : ''
      const leftPair = is_surrogate(left.charCodeAt(left.length - 2), left.charCodeAt(left.length - 1))
      const rightPair = is_surrogate(right.charCodeAt(0), right.charCodeAt(1))

      // Missing and empty text tokens both count as a space.
      last = left.slice(leftPair ? -2 : -1) || ' '
      next = right.slice(0, rightPair ? 2 : 1) || ' '
    }

    let remove_break = false

    // remove newline if it's adjacent to ZWSP
    if (last === '\u200b' || next === '\u200b') remove_break = true

    // remove newline if both characters are fullwidth (F), wide (W) or
    // halfwidth (H), but not Hangul
    if (/^[fwh]$/.test(eastAsianWidthType(last.codePointAt(0))[0]) &&
        /^[fwh]$/.test(eastAsianWidthType(next.codePointAt(0))[0])) {
      if (!is_hangul(last) && !is_hangul(next)) remove_break = true
    }

    if (remove_break) {
      tokens[i].type = 'text'
      tokens[i].content = ''
      // This empty text token is now the left neighbor of later breaks in the gap.
      last = ' '
    }
  }
}

function cjk_breaks (state) {
  for (let blkIdx = state.tokens.length - 1; blkIdx >= 0; blkIdx--) {
    if (state.tokens[blkIdx].type !== 'inline') continue

    process_inlines(state.tokens[blkIdx].children, state)
  }
}

export default function cjk_breaks_plugin (md) {
  md.core.ruler.push('cjk_breaks', cjk_breaks)
};
