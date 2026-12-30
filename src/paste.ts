/**
 * Paste auto-correction — detect wrong-layout gibberish in pasted text and
 * fix it, without forcing a mode on the input.
 *
 *   <input data-kokey-paste>            — via observe()
 *   bindPaste(el)                       — imperative
 *
 * Detection is a heuristic and deliberately conservative; it only fires on
 * the two Korean cases where composition itself is the signal:
 *
 *  - English typed in Korean mode ("ㅗ디ㅣㅐ") — different vowel jamo in a
 *    row, attached to consonants or syllables, mark gibberish. Jamo people
 *    really write (ㅋㅋㅋ, 힘들다 ㅠㅠ, 네ㅔㅔ) do not, and a run that
 *    reads as genuine Korean vetoes the fix.
 *  - Korean typed in English mode ("dkssudgktpdy") — fires only when every
 *    word recomposes into complete syllables with nothing left over AND most
 *    words contain letter pairs English does not use. Plenty of English
 *    composes ("the dog" → 솓 앻, "special" → 넫챠미), so composing alone is
 *    no evidence. A single word must also yield at least three syllables.
 *
 * A missed fix costs a keystroke; a wrong one silently destroys what the
 * user pasted. When in doubt, this returns null.
 *
 * Other layouts (ru, th, …) are out of scope for auto-detection — any Latin
 * string maps to those scripts, so there is no validity signal without a
 * dictionary. Use `toEn` / explicit modes for those.
 *
 * Before applying, a cancelable `kokey-paste` CustomEvent fires on the input
 * with `detail: { pasted, fixed }`; call `preventDefault()` to veto.
 */
import { toEn } from './registry'
import { enToKo } from './enToKo'
import { koToEn } from './koToEn'
import { JUNGSUNG } from './maps'

type Bindable = HTMLInputElement | HTMLTextAreaElement

const isSyllable = (cp: number): boolean => cp >= 0xac00 && cp <= 0xd7a3
const isJamo = (cp: number): boolean =>
  (cp >= 0x3130 && cp <= 0x318f) || (cp >= 0x1100 && cp <= 0x11ff)
const hasLatin = (s: string): boolean => /[a-zA-Z]/.test(s)

/**
 * For each first letter, the second letters English words and names
 * practically never put after it. Korean typed on QWERTY hits these all the
 * time. Left out are pairs found in English that also composes into Hangul: "nx"
 * (anxiety), "dn" (Sydney), "rh" (rhetoric), "lw" (always), "hw" (throwback).
 */
const UNENGLISH_PAIRS: Record<string, string> = {
  b: 'ghknqvwxz', c: 'gjnpqvwxz', d: 'kqxz', f: 'ghjknpqvwxz',
  g: 'bcjkpqvwxz', h: 'bgjkpqvxz', i: 'hwy',
  j: 'bcdfghijklmnpqrtvwxyz', k: 'hjmpqvwxz', l: 'hjqxz', m: 'fghjqtvxz',
  n: 'z', p: 'fjknqvwxz', q: 'abcdefghjklmnprstvwxyz',
  r: 'jxz', s: 'gjqvx', t: 'jkqvx', u: 'hjy',
  v: 'bcdfghjmnpqrstwxz', w: 'cfjqtvxz',
  x: 'bdfghjklmnqrswz', y: 'hjkqv', z: 'bdfghjknpqrstvwx'
}

/** How Korean words start on QWERTY (이 dl, 가 rk, 하 gk), English practically never. */
const UNENGLISH_START =
  /^(?:a[hj]|c[jk]|d[lnp]|e[hjk]|f[hjkmnp]|g[bjkmp]|q[bhjklmnp]|r[bjklmnp]|s[bj]|t[bjklmnp]|v[hjkmnp]|w[jklmnp]|x[jklmnp]|z[bjklmnp])/i

function looksUnEnglish(word: string): boolean {
  const s = word.toLowerCase().replace(/^[^a-z]+/, '')
  if (UNENGLISH_START.test(s)) return true
  for (let i = 1; i < s.length; i++) {
    if (UNENGLISH_PAIRS[s[i - 1]!]?.includes(s[i]!)) return true
  }
  return false
}

/** One-syllable Korean words whose keystrokes look like English: 내 is "so". */
const COMMON_KOREAN = /^[내새해왜때개두뒤앱]$/

/** Vowel jamo that turn up inside mistyped English (o, i, O, p, u, P, y, l). */
const ENGLISH_VOWEL_JAMO = 'ㅐㅑㅒㅔㅕㅖㅛㅣ'

/**
 * Does this Hangul run carry vowel jamo the way mistyped English does — two
 * different ones in a row, next to a consonant or a syllable ("ㅗㅐㅈ",
 * "ㅗ디ㅣㅐ")? Not evidence, because people write them: crying and deadpan
 * faces (ㅠㅠ, ㅜㅜ, ㅡㅡ), drawn-out endings (네ㅔㅔ), laughter next to
 * vowels (ㅗㅜㅑㅋㅋ), and vowels being talked about (ㅑㅕ는).
 */
function hasMistypedVowels(run: string): boolean {
  if (/^[ㅏ-ㅣ]+(은|는|이|가|을|를|과|와|의|도|로|에|만|나|랑)?$/.test(run)) return false
  if (!/[^ㅏ-ㅣㅋㅎ]/.test(run)) return false
  for (const m of run.matchAll(/[ㅏ-ㅣ]+/g)) {
    const vowels = m[0]
    if (new Set(vowels).size < 2 || /^[ㅗㅓ]ㅜㅑ+$/.test(vowels)) continue
    // the last vowel key of the syllable before, so 왜ㅐㅐ reads as drawn out
    const before = run.charCodeAt(m.index - 1)
    const drawnOut = isSyllable(before)
      ? koToEn(JUNGSUNG[Math.floor((before - 0xac00) / 28) % 21]!).slice(-1)
      : ''
    for (const v of vowels) {
      if (ENGLISH_VOWEL_JAMO.includes(v) && koToEn(v) !== drawnOut) return true
    }
  }
  return false
}

/**
 * English typed in Korean mode: at least one run has mistyped vowels, and
 * every Hangul run turns into something that could be an English word — one
 * run that reads as genuine Korean is enough to leave it all alone.
 */
function looksLikeMistypedEnglish(text: string): boolean {
  const runs = text.normalize('NFC').match(/[ㄱ-ㅣ가-힣]+/g) ?? []
  if (!runs.some(hasMistypedVowels)) return false
  return runs.every((run) => {
    const word = koToEn(run)
    if (word.length === 1) return true
    if (!/[aeiouy]/i.test(word) || /[a-z][A-Z]/.test(word) || looksUnEnglish(word)) return false
    // complete syllables only (메일, 내): real Korean unless it reads as English
    return (
      /[ㄱ-ㅣ]/.test(run) ||
      !(COMMON_KOREAN.test(run) || /[^aeiouy]{4}|[^aeiouy]j$|q$/i.test(word))
    )
  })
}

/**
 * Korean typed in English mode: every word recomposes completely, and most
 * of the words contain letter pairs English does not have.
 */
function looksLikeMistypedKorean(text: string): boolean {
  const tokens = text.split(/\s+/).filter(hasLatin)
  let syllables = 0
  let unEnglish = 0
  let longUnEnglish = false
  for (const token of tokens) {
    // file names, domains, identifiers: sitemap.xml, sortKeys
    if (/[a-z][^a-z\s,!?~]+[a-z]/i.test(token)) return false
    if (/[a-z]/.test(token) && /[a-zA-Z][ASDFGHJKLZXCVBNMYUI]/.test(token)) return false
    const composed = enToKo(token)
    if (hasLatin(composed)) return false
    let own = 0
    for (const ch of composed) {
      const cp = ch.codePointAt(0)!
      if (isJamo(cp)) return false
      if (isSyllable(cp)) own += 1
    }
    syllables += own
    // short all-caps words are acronyms (SMTP, VHS), not evidence
    const acronym = own < 3 && !/[a-z]/.test(token)
    if (!acronym && looksUnEnglish(token)) {
      unEnglish += 1
      if (own >= 2) longUnEnglish = true
    }
  }
  if (!longUnEnglish || unEnglish * 2 <= tokens.length) return false
  return tokens.length > 1 || syllables >= 3
}

/**
 * Return the corrected text if `text` looks like wrong-layout gibberish,
 * `null` otherwise. The building block behind `bindPaste` — usable directly
 * to build suggest-instead-of-replace UIs.
 */
export function fixMistyped(text: string): string | null {
  if (looksLikeMistypedEnglish(text)) {
    const fixed = toEn(text)
    return fixed === text ? null : fixed
  }
  const cp = [...text].some((ch) => {
    const c = ch.codePointAt(0)!
    return isJamo(c) || isSyllable(c)
  })
  if (!cp && looksLikeMistypedKorean(text)) {
    const fixed = enToKo(text)
    return fixed === text ? null : fixed
  }
  return null
}

const pasteUnbinders = new WeakMap<Bindable, () => void>()

/**
 * Watch an input for pastes and auto-correct wrong-layout text. Returns an
 * unbind function; binding an already-bound element returns the existing
 * unbinder. Fires a bubbling `input` event after correcting so framework
 * bindings pick up the new value.
 */
export function bindPaste(el: Bindable): () => void {
  const existing = pasteUnbinders.get(el)
  if (existing) return existing

  const onPaste = (e: Event): void => {
    const pasted = (e as ClipboardEvent).clipboardData?.getData('text')
    if (!pasted) return
    const fixed = fixMistyped(pasted)
    if (fixed === null || fixed === pasted) return
    const approved = el.dispatchEvent(
      new CustomEvent('kokey-paste', {
        bubbles: true,
        cancelable: true,
        detail: { pasted, fixed }
      })
    )
    if (!approved) return
    e.preventDefault()
    const start = el.selectionStart ?? el.value.length // null: no selection API
    const end = el.selectionEnd ?? start
    el.value = el.value.slice(0, start) + fixed + el.value.slice(end)
    const caret = start + fixed.length
    // type="email" and friends throw here, which would swallow the event below
    if (el.selectionStart !== null) el.setSelectionRange(caret, caret)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }

  el.addEventListener('paste', onPaste)
  const unbind = (): void => {
    el.removeEventListener('paste', onPaste)
    pasteUnbinders.delete(el)
  }
  pasteUnbinders.set(el, unbind)
  return unbind
}
