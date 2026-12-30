// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act, createElement, useState, type ReactElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { KokeyInput } from './react'

let root: Root
let host: HTMLElement

beforeEach(() => {
  ;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true
  host = document.body.appendChild(document.createElement('div'))
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  document.body.innerHTML = ''
})

let state = ''
function Field({ mode }: { mode: string }): ReactElement {
  const [value, setValue] = useState('')
  state = value
  return createElement(KokeyInput, {
    mode,
    value,
    onChange: (e) => setValue(e.target.value)
  })
}

/** One native-IME syllable: compose at the caret, then commit. */
function compose(el: HTMLInputElement, text: string): void {
  const at = el.selectionStart!
  const setValue = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value'
  )!.set!
  act(() => {
    el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
    setValue.call(el, el.value.slice(0, at) + text + el.value.slice(at))
    el.setSelectionRange(at + text.length, at + text.length)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
  act(() => {
    el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
  })
}

describe('KokeyInput (React component)', () => {
  it('keeps the caret behind the converted text after each composition', () => {
    act(() => root.render(createElement(Field, { mode: 'en' })))
    const el = host.querySelector('input')!

    compose(el, '안')
    expect(el.value).toBe('dks')
    expect(el.selectionStart).toBe(3)

    compose(el, '녕')
    expect(el.value).toBe('dkssud')
    expect(el.selectionStart).toBe(6)
    expect(state).toBe('dkssud')
  })

  it('keeps the caret when composing before existing text', () => {
    act(() => root.render(createElement(Field, { mode: 'en' })))
    const el = host.querySelector('input')!
    compose(el, '안')
    act(() => el.setSelectionRange(0, 0))
    compose(el, '녕')
    expect(el.value).toBe('suddks')
    expect(el.selectionStart).toBe(3)
  })
})
