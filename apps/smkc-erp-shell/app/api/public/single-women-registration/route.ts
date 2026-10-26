import { NextRequest } from 'next/server'
import { proxyWcwcRequest } from '../../women-child-welfare/proxy'

const PUBLIC_SINGLE_WOMEN_API = '/api/women-child-welfare/single-women/register'

function buildPath(search: string): string {
  return `${PUBLIC_SINGLE_WOMEN_API}${search}`
}

export async function POST(req: NextRequest) {
  return proxyWcwcRequest('POST', buildPath(req.nextUrl.search), req)
}
