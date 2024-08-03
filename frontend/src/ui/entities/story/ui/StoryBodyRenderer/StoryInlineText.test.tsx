import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StoryInlineText } from './StoryInlineText'

describe('StoryInlineText', () => {
  it('strips script tags and event handlers', () => {
    const { container } = render(
      <StoryInlineText
        html={'<p>Hi</p><script>alert(1)</script><img src=x onerror=alert(1) />'}
        variant="body1"
      />,
    )
    expect(container.innerHTML).not.toMatch(/script/i)
    expect(container.innerHTML).not.toMatch(/onerror/i)
    expect(container.textContent).toContain('Hi')
  })

  it('keeps safe links', () => {
    const { container } = render(
      <StoryInlineText
        html={'<a href="https://example.com" target="_blank" rel="noopener">link</a>'}
        variant="body1"
      />,
    )
    expect(container.querySelector('a[href="https://example.com"]')).not.toBeNull()
  })
})
