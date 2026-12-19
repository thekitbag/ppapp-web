import { useEffect, useState } from 'react'
import { disconnectApp, listConnectedApps, type ConnectedApp } from '../api/oauth'

/** Apps such as ChatGPT that connected through MCP OAuth instead of a personal access token. */
export default function ConnectedApps() {
  const [apps, setApps] = useState<ConnectedApp[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    listConnectedApps().then(data => { if (active) setApps(data) })
      .catch(() => { if (active) setError('Could not load connected apps. Please try again.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  async function disconnect(app: ConnectedApp) {
    setBusy(true); setError('')
    try {
      await disconnectApp(app.id)
      setApps(current => current.filter(item => item.id !== app.id))
    } catch { setError(`Could not disconnect ${app.client_name}. Please try again.`) }
    finally { setBusy(false) }
  }

  return <div className="card-brutal p-6 space-y-3">
    <h3 className="text-xl font-bold">Connected apps</h3>
    <p>Apps such as ChatGPT connect by signing in to Eigentask, with no token to copy.
      Add <code className="font-mono break-all">https://api.eigentask.co.uk/mcp</code> as a connector in the app, then approve it here when asked.</p>
    {error && <p role="alert">{error}</p>}
    {loading ? <p>Loading connected apps…</p> : apps.length === 0 ? <p>No connected apps.</p> :
      <ul className="space-y-3">{apps.map(app => <li key={app.id} className="border-b pb-3">
        <p className="font-bold">{app.client_name}</p>
        <p>{app.redirect_host ? `${app.redirect_host} · ` : ''}{app.scopes.join(', ')} · Connected {new Date(app.created_at).toLocaleDateString()}</p>
        <p>Last used: {app.last_used_at ? new Date(app.last_used_at).toLocaleString() : 'Never'}</p>
        <button className="underline" disabled={busy} onClick={() => disconnect(app)}>Disconnect {app.client_name}</button>
      </li>)}</ul>}
  </div>
}
