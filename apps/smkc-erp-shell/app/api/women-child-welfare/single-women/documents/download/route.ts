import { NextRequest } from 'next/server'
import { buildWcwcPath, proxyWcwcRequest } from '@/app/api/women-child-welfare/proxy'

export async function GET(req: NextRequest) {
  return proxyWcwcRequest('GET', buildWcwcPath('/single-women/documents/download', req.nextUrl.search), req)
}