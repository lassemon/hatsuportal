import { describe, expect, it } from 'vitest'
import { visibleTextFromInlineHtml } from './visibleTextFromInlineHtml'

describe('visibleTextFromInlineHtml', () => {
  it('strips tags and normalizes nbsp', () => {
    expect(visibleTextFromInlineHtml('&nbsp;')).toBe('')
    expect(visibleTextFromInlineHtml('\u00a0')).toBe('')
    expect(visibleTextFromInlineHtml('<p>Hello</p>')).toBe('Hello')
    expect(visibleTextFromInlineHtml('   ')).toBe('')
  })
})
