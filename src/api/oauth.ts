import { api } from './client'
import type { components } from '../types/api'

export type ConnectedApp = components['schemas']['GrantOut']

export async function listConnectedApps(): Promise<ConnectedApp[]> {
  return (await api.get('/oauth/grants')).data
}

export async function disconnectApp(id: string): Promise<void> {
  await api.delete(`/oauth/grants/${id}`)
}
