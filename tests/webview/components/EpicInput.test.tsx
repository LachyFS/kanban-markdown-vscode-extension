// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EpicInput } from '../../../src/webview/components/EpicInput'
import { useStore } from '../../../src/webview/store'
import type { Feature } from '../../../src/shared/types'

// ---------------------------------------------------------------------------
// Store reset
// ---------------------------------------------------------------------------

const initialState = useStore.getState()

beforeEach(() => {
  useStore.setState(initialState, true)
})

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeFeature(overrides: Partial<Feature> = {}): Feature {
  return {
    id: 'feat-1',
    status: 'backlog',
    priority: 'medium',
    assignee: null,
    epic: null,
    dueDate: null,
    created: '2026-01-01T00:00:00.000Z',
    modified: '2026-01-01T00:00:00.000Z',
    completedAt: null,
    labels: [],
    order: 'a0',
    content: '# My Feature',
    filePath: '/workspace/features/feat.md',
    ...overrides
  }
}

function setup(value = '', onChange = vi.fn()) {
  useStore.setState({
    features: [
      makeFeature({ id: 'f1', epic: 'Alpha' }),
      makeFeature({ id: 'f2', epic: 'Beta' }),
      makeFeature({ id: 'f3', epic: 'Gamma' })
    ]
  })
  const user = userEvent.setup()
  render(<EpicInput value={value} onChange={onChange} />)
  return { user, onChange }
}

// ---------------------------------------------------------------------------
// Keyboard navigation
// ---------------------------------------------------------------------------

describe('EpicInput — keyboard navigation', () => {
  it('shows suggestions on focus', async () => {
    const { user } = setup()
    await user.click(screen.getByPlaceholderText('No epic'))
    expect(screen.getByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()
    expect(screen.getByText('Gamma')).toBeInTheDocument()
  })

  it('selects the highlighted suggestion with ArrowDown + Enter', async () => {
    const { user, onChange } = setup()
    await user.click(screen.getByPlaceholderText('No epic'))
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onChange).toHaveBeenCalledWith('Alpha')
  })

  it('moves the highlight with repeated ArrowDown', async () => {
    const { user, onChange } = setup()
    await user.click(screen.getByPlaceholderText('No epic'))
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(onChange).toHaveBeenCalledWith('Beta')
  })

  it('wraps to the last suggestion with ArrowUp', async () => {
    const { user, onChange } = setup()
    await user.click(screen.getByPlaceholderText('No epic'))
    await user.keyboard('{ArrowUp}{Enter}')
    expect(onChange).toHaveBeenCalledWith('Gamma')
  })

  it('selects the highlighted suggestion with Tab', async () => {
    const { user, onChange } = setup()
    await user.click(screen.getByPlaceholderText('No epic'))
    await user.keyboard('{ArrowDown}{Tab}')
    expect(onChange).toHaveBeenCalledWith('Alpha')
  })

  it('does not select anything on Enter without a highlighted suggestion', async () => {
    const { user, onChange } = setup()
    await user.click(screen.getByPlaceholderText('No epic'))
    await user.keyboard('{Enter}')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('closes the suggestion list on Escape', async () => {
    const { user } = setup()
    await user.click(screen.getByPlaceholderText('No epic'))
    expect(screen.getByText('Alpha')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByText('Alpha')).not.toBeInTheDocument()
  })
})
