/**
 * DOM layer — enforce an input mode on <input>/<textarea> regardless of the
 * user's IME/layout state.
 *
 *   <input data-kokey="ko">   — QWERTY keystrokes compose into Hangul
 *   <input data-kokey="ru">   — QWERTY keystrokes become Russian (register(ru) first)
 *   <input data-kokey="en">   — any registered script is restored to QWERTY
 *   <input data-hangul="ko">  — legacy alias, still supported
 *
 * Composition-safe: while the native IME is composing we never touch the
 * value (that would break the composition); conversion runs on
 * `compositionend` and on regular (non-composing) `input` events.
 * The cursor is preserved by converting the text before the caret and using
 * its converted length as the new caret position.
 */
import { getLayout, toEn } from './registry'
import { bindPaste } from './paste'
import { bindSuggest } from './suggest'

/** Legacy mode union kept for compatibility — `KokeyMode` supersedes it. */
export type HangulMode = 'ko' | 'en'
/** 'en' to restore QWERTY, or the id of a registered layout to enforce it. */
export type KokeyMode = 'en' | (string & {})

type Bindable = HTMLInputElement | HTMLTextAreaElement

const SELECTOR =
  'input[data-kokey], textarea[data-kokey], input[data-hangul], textarea[data-hangul]'
const PASTE_SELECTOR = 'input[data-kokey-paste], textarea[data-kokey-paste]'
const SUGGEST_SELECTOR =
  'input[data-kokey-suggest], textarea[data-kokey-suggest]'

const unbinders = new WeakMap<Bindable, () => void>()

function resolveMode(el: Bindable, fixed?: KokeyMode): KokeyMode | null {
  const m =
    fixed ?? el.getAttribute('data-kokey') ?? el.getAttribute('data-hangul')
  return m ? m : null
}

/**
 * Convert a value the way the DOM layer would for the given mode.
 *
 * Layout modes normalize through both directions so progressive typing works:
 * the visible value may already contain composed text from previous
 * keystrokes (`안` + `s` → decompose to `dkss` → recompose to `안ㄴ`).
 * This treats the whole string as one run of keystrokes. An input knows
 * more — which syllable is still being typed — so `applyToInput` leaves
 * committed Hangul alone.
 */
export function convert(value: string, mode: KokeyMode): string {
  if (mode === 'en') return toEn(value)
  const layout = getLayout(mode)
  return layout ? layout.fromLatin(layout.toLatin(value)) : value
}

/**
 * What the last Hangul conversion left in an input. While the value still
 * matches and typing continues at `caret`, the character before it is an
 * unfinished syllable; everywhere else the Hangul is committed text.
 */
const composed = new WeakMap<Bindable, { value: string; caret: number }>()

/** Where the unfinished syllable of `el` ends in `value`, or -1 for none. */
function openSyllableEnd(el: Bindable, value: string): number {
  const last = composed.get(el)
  if (!last || value.length < last.value.length) return -1
  return value.startsWith(last.value.slice(0, last.caret)) &&
    value.endsWith(last.value.slice(last.caret))
    ? last.caret
    : -1
}

/**
 * Compose the Latin keystrokes in `value` into Hangul the way an IME does:
 * they continue the syllable ending at `open`, and never touch any other
 * Hangul (typing k between 안 and 녕 gives 안ㅏ녕, not 아나녕).
 */
function composeKeystrokes(value: string, open: number): string {
  return value.replace(
    /([ㄱ-ㅣ가-힣]?)([a-zA-Z]+)/g,
    (typed, before: string, keys: string, at: number) =>
      before && at + 1 === open
        ? convert(typed, 'ko')
        : before + convert(keys, 'ko')
  )
}

/**
 * Convert an input's value in place, preserving the caret (the text before
 * the caret is converted separately and its length becomes the new caret
 * position). Returns whether the value changed — the building block the
 * bind/observe layer and the framework components share.
 */
export function applyToInput(el: Bindable, mode: KokeyMode): boolean {
  return convertInput(el, mode, (next) => {
    el.value = next
  })
}

/** `applyToInput` with the value write supplied by the caller (React). */
export function convertInput(
  el: Bindable,
  mode: KokeyMode,
  write: (next: string) => void
): boolean {
  const value = el.value
  const open = mode === 'ko' ? openSyllableEnd(el, value) : -1
  const run = (text: string): string =>
    mode === 'ko' ? composeKeystrokes(text, open) : convert(text, mode)
  const next = run(value)
  if (next === value) {
    if (composed.get(el)?.value !== value) composed.delete(el)
    return false
  }
  const caret = el.selectionStart
  const pos = caret === null ? next.length : run(value.slice(0, caret)).length
  write(next)
  if (caret !== null) el.setSelectionRange(pos, pos)
  if (mode === 'ko') composed.set(el, { value: next, caret: pos })
  return true
}

export interface BindOptions {
  /**
   * Re-dispatch a bubbling `input` event after a conversion changes the
   * value. Frameworks that attach their own `input` listeners before the
   * binding (Svelte's `bind:value`) read the value before conversion runs;
   * the re-dispatched event lets them pick up the converted value. Safe
   * against loops — conversion is idempotent, so the second pass changes
   * nothing and does not re-dispatch.
   */
  resync?: boolean
}

/**
 * Bind conversion to a single element. The mode is read from the
 * `data-kokey` (or legacy `data-hangul`) attribute at event time unless
 * `mode` is given explicitly. Returns an unbind function. Binding an
 * already-bound element is a no-op that returns the existing unbinder.
 */
export function bind(
  el: Bindable,
  mode?: KokeyMode,
  opts?: BindOptions
): () => void {
  const existing = unbinders.get(el)
  if (existing) return existing

  let composing = false

  const run = (): void => {
    const m = resolveMode(el, mode)
    if (m && applyToInput(el, m) && opts?.resync) {
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }
  }

  const onCompositionStart = (): void => {
    composing = true
  }
  const onCompositionEnd = (): void => {
    composing = false
    run()
  }
  const onInput = (): void => {
    if (!composing) run()
  }

  el.addEventListener('compositionstart', onCompositionStart)
  el.addEventListener('compositionend', onCompositionEnd)
  el.addEventListener('input', onInput)

  const unbind = (): void => {
    el.removeEventListener('compositionstart', onCompositionStart)
    el.removeEventListener('compositionend', onCompositionEnd)
    el.removeEventListener('input', onInput)
    unbinders.delete(el)
  }
  unbinders.set(el, unbind)
  return unbind
}

function isBindable(node: unknown): node is Bindable {
  return (
    typeof HTMLInputElement !== 'undefined' &&
    (node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement)
  )
}

function bindAll(scope: ParentNode): void {
  for (const el of scope.querySelectorAll(SELECTOR)) {
    if (isBindable(el)) bind(el)
  }
  for (const el of scope.querySelectorAll(PASTE_SELECTOR)) {
    if (isBindable(el)) bindPaste(el)
  }
  for (const el of scope.querySelectorAll(SUGGEST_SELECTOR)) {
    if (isBindable(el)) bindSuggest(el)
  }
}

/**
 * Framework-agnostic ref-callback factory: pass the element to bind, `null`
 * to unbind. This is what the React `useKokey` hook wraps — usable directly
 * with any library that hands you element refs.
 */
export function createRefBinder(
  mode?: KokeyMode
): (el: Bindable | null) => void {
  let unbind: (() => void) | null = null
  return (el) => {
    unbind?.()
    unbind = el ? bind(el, mode) : null
  }
}

/**
 * Bind every `[data-kokey]` / `[data-hangul]` / `[data-kokey-paste]` input
 * under `root` (default: `document`) and keep watching for inputs added
 * later or gaining the attribute. Returns a stop function that disconnects
 * the observer (existing bindings stay; removing `data-kokey` already
 * disables conversion because the mode is read at event time).
 */
export function observe(root: ParentNode = document): () => void {
  bindAll(root)

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes' && isBindable(record.target)) {
        if (
          record.target.hasAttribute('data-kokey') ||
          record.target.hasAttribute('data-hangul')
        ) {
          bind(record.target)
        }
        if (record.target.hasAttribute('data-kokey-paste')) {
          bindPaste(record.target)
        }
        if (record.target.hasAttribute('data-kokey-suggest')) {
          bindSuggest(record.target)
        }
        continue
      }
      for (const node of record.addedNodes) {
        if (isBindable(node)) {
          if (node.matches(SELECTOR)) bind(node)
          if (node.matches(PASTE_SELECTOR)) bindPaste(node)
          if (node.matches(SUGGEST_SELECTOR)) bindSuggest(node)
        } else if (node instanceof Element) bindAll(node)
      }
    }
  })

  observer.observe(root as Node, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: [
      'data-kokey',
      'data-hangul',
      'data-kokey-paste',
      'data-kokey-suggest'
    ]
  })
  return () => observer.disconnect()
}
