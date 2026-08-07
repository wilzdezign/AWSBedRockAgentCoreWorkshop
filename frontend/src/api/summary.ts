import { api } from './client'
import type { Summary, SingleResponse } from '../types'

export async function getSummary(): Promise<SingleResponse<Summary>> {
  return api.get<SingleResponse<Summary>>('/summary')
}
