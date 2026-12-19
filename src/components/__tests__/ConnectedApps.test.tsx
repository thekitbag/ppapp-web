import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '../../test/utils'
import userEvent from '@testing-library/user-event'
import ConnectedApps from '../ConnectedApps'
import { disconnectApp, listConnectedApps } from '../../api/oauth'

vi.mock('../../api/oauth', () => ({ listConnectedApps: vi.fn(), disconnectApp: vi.fn() }))
const chatgpt = { id:'grant-1', client_name:'ChatGPT', redirect_host:'chatgpt.com', scopes:['read','write'],
  created_at:'2026-12-18T12:00:00Z', last_used_at:null }

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(listConnectedApps).mockResolvedValue([])
  vi.mocked(disconnectApp).mockResolvedValue(undefined)
})

describe('Connected apps', () => {
  it('shows an empty state with connection instructions', async () => {
    render(<ConnectedApps />)
    expect(await screen.findByText('No connected apps.')).toBeInTheDocument()
    expect(screen.getByText('https://api.eigentask.co.uk/mcp')).toBeInTheDocument()
  })

  it('lists apps and disconnects one', async () => {
    vi.mocked(listConnectedApps).mockResolvedValue([chatgpt])
    const user = userEvent.setup()
    render(<ConnectedApps />)
    expect(await screen.findByText(/chatgpt\.com · read, write/)).toBeInTheDocument()
    expect(screen.getByText('Last used: Never')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Disconnect ChatGPT' }))
    await waitFor(() => expect(disconnectApp).toHaveBeenCalledWith('grant-1'))
    expect(await screen.findByText('No connected apps.')).toBeInTheDocument()
  })

  it('keeps the app listed and shows an error when disconnecting fails', async () => {
    vi.mocked(listConnectedApps).mockResolvedValue([chatgpt])
    vi.mocked(disconnectApp).mockRejectedValue(new Error('network'))
    const user = userEvent.setup()
    render(<ConnectedApps />)
    await user.click(await screen.findByRole('button', { name: 'Disconnect ChatGPT' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not disconnect ChatGPT')
    expect(screen.getByRole('button', { name: 'Disconnect ChatGPT' })).toBeInTheDocument()
  })

  it('reports a load failure', async () => {
    vi.mocked(listConnectedApps).mockRejectedValue(new Error('network'))
    render(<ConnectedApps />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load connected apps')
  })
})
