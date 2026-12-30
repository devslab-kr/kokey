// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { bind, observe } from './dom'
import { enToKo } from './enToKo'
import { register } from './registry'
import { ru } from './layouts/ru'

function makeInput(mode: string): HTMLInputElement {
  const el = document.createElement('input')
  el.setAttribute('data-hangul', mode)
  document.body.appendChild(el)
  return el
}

function type(el: HTMLInputElement, char: string): void {
  el.value += char
  el.setSelectionRange(el.value.length, el.value.length)
  el.dispatchEvent(new Event('input', { bubbles: true }))
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('bind — en mode', () => {
  it('restores Hangul wedge-scanner input to QWERTY', () => {
    const el = makeInput('en')
    bind(el)
    el.value = 'ㅇㄴㅁ쇼2068601'
    el.setSelectionRange(el.value.length, el.value.length)
    el.dispatchEvent(new Event('input'))
    expect(el.value).toBe('dsaty2068601')
  })

  it('leaves plain ASCII untouched', () => {
    const el = makeInput('en')
    bind(el)
    type(el, 'a')
    expect(el.value).toBe('a')
  })
})

describe('bind — ko mode', () => {
  it('composes progressively like an IME', () => {
    const el = makeInput('ko')
    bind(el)
    const steps: Array<[string, string]> = [
      ['d', 'ㅇ'],
      ['k', '아'],
      ['s', '안'],
      ['s', '안ㄴ'],
      ['u', '안녀'],
      ['d', '안녕']
    ]
    for (const [key, expected] of steps) {
      type(el, key)
      expect(el.value).toBe(expected)
    }
  })

  it('keeps the caret at the converted position', () => {
    const el = makeInput('ko')
    bind(el)
    type(el, 'd')
    type(el, 'k')
    expect(el.selectionStart).toBe(1)
  })
})

describe('bind — ko mode, editing existing text', () => {
  function insert(el: HTMLInputElement, at: number, char: string): void {
    el.value = el.value.slice(0, at) + char + el.value.slice(at)
    el.setSelectionRange(at + 1, at + 1)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }

  it('does not recompose the syllables around an insertion', () => {
    const el = makeInput('ko')
    bind(el)
    el.value = '안녕'
    insert(el, 1, 'k')
    expect(el.value).toBe('안ㅏ녕') // not 아나녕
    expect(el.selectionStart).toBe(2)
  })

  it('composes a syllable typed mid-text and keeps the caret behind it', () => {
    const el = makeInput('ko')
    bind(el)
    for (const key of 'dkssud') type(el, key)
    insert(el, 1, 'g')
    insert(el, el.selectionStart!, 'k')
    insert(el, el.selectionStart!, 's')
    expect(el.value).toBe('안한녕')
    expect(el.selectionStart).toBe(2)
    insert(el, 2, 'k') // still composing 한, so the ㄴ carries over
    expect(el.value).toBe('안하나녕')
  })

  it('leaves standalone jamo elsewhere in the field alone', () => {
    const el = makeInput('ko')
    bind(el)
    el.value = '가ㄱ '
    type(el, 'd')
    expect(el.value).toBe('가ㄱ ㅇ') // not 각 ㅇ
  })

  it('types the same text key by key as in one go', () => {
    const keys = 'rkqtdjqtsms ekfrrkfql dhkssu RhcEjr gmlEnrRhk'
    const el = makeInput('ko')
    bind(el)
    for (const key of keys) type(el, key)
    expect(el.value).toBe(enToKo(keys))
  })
})

describe('bind — composition safety', () => {
  it('does not convert while the IME is composing', () => {
    const el = makeInput('en')
    bind(el)
    el.dispatchEvent(new CompositionEvent('compositionstart'))
    el.value = '안'
    el.dispatchEvent(new Event('input'))
    expect(el.value).toBe('안')
    el.dispatchEvent(new CompositionEvent('compositionend'))
    expect(el.value).toBe('dks')
  })

  it('restores decomposed Hangul only after composition ends', () => {
    const el = makeInput('en')
    bind(el)
    const decomposed = '값'.normalize('NFD')
    el.dispatchEvent(new CompositionEvent('compositionstart'))
    type(el, decomposed)
    expect(el.value).toBe(decomposed)
    el.dispatchEvent(new CompositionEvent('compositionend'))
    expect(el.value).toBe('rkqt')
    expect(el.selectionStart).toBe(4)
  })
})

describe('bind — lifecycle', () => {
  it('is idempotent and unbind stops converting', () => {
    const el = makeInput('en')
    const unbind = bind(el)
    expect(bind(el)).toBe(unbind)
    unbind()
    el.value = '안'
    el.dispatchEvent(new Event('input'))
    expect(el.value).toBe('안')
  })

  it('reads mode from the attribute at event time', () => {
    const el = makeInput('en')
    bind(el)
    el.removeAttribute('data-hangul')
    el.value = '안'
    el.dispatchEvent(new Event('input'))
    expect(el.value).toBe('안')
  })
})

describe('bind — data-kokey layouts', () => {
  it('enforces a registered non-Korean layout', () => {
    register(ru)
    const el = document.createElement('input')
    el.setAttribute('data-kokey', 'ru')
    document.body.appendChild(el)
    bind(el)
    for (const key of 'ghbdtn') type(el, key)
    expect(el.value).toBe('привет')
  })

  it('en mode restores any registered script', () => {
    register(ru)
    const el = document.createElement('input')
    el.setAttribute('data-kokey', 'en')
    document.body.appendChild(el)
    bind(el)
    el.value = 'привет안녕'
    el.setSelectionRange(el.value.length, el.value.length)
    el.dispatchEvent(new Event('input'))
    expect(el.value).toBe('ghbdtndkssud')
  })

  it('ignores unregistered layout ids', () => {
    const el = document.createElement('input')
    el.setAttribute('data-kokey', 'zz')
    document.body.appendChild(el)
    bind(el)
    type(el, 'a')
    expect(el.value).toBe('a')
  })
})

describe('observe', () => {
  it('binds existing and later-added inputs', async () => {
    const first = makeInput('ko')
    const stop = observe(document)
    type(first, 'd')
    expect(first.value).toBe('ㅇ')

    const later = document.createElement('input')
    later.setAttribute('data-hangul', 'en')
    document.body.appendChild(later)
    await new Promise((r) => setTimeout(r, 0))
    later.value = '안'
    later.dispatchEvent(new Event('input'))
    expect(later.value).toBe('dks')
    stop()
  })

  it('binds when the attribute is added later', async () => {
    const el = document.createElement('input')
    document.body.appendChild(el)
    const stop = observe(document)
    el.setAttribute('data-hangul', 'ko')
    await new Promise((r) => setTimeout(r, 0))
    type(el, 'd')
    expect(el.value).toBe('ㅇ')
    stop()
  })
})
