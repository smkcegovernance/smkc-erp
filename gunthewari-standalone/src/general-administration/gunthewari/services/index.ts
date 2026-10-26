import type { GunthewariService } from './types'
import { getMockGunthewariService } from './mockService'

export function getGunthewariService(): GunthewariService {
  return getMockGunthewariService()
}

export * from './types'
export { DEMO_OTP, DOCUMENT_MASTER, OFFICERS } from './mockData'
