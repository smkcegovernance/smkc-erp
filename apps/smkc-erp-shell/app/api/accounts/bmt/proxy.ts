import { NextRequest, NextResponse } from 'next/server'
import { classifyUpstreamFetchError, fetchWithTimeout } from '@/lib/apiErrors'
import { buildAuthHeaders } from '@smkc/api-client'

function getApiBaseUrl(): string {
  const baseUrl = process.env.SMKC_API_BASE_URL ?? ''
  if (!baseUrl) throw new Error('SMKC_API_BASE_URL environment variable is not set')
  return baseUrl.replace(/\/+$/, '')
}

function copyResponseHeaders(source: Headers): Headers {
  const headers = new Headers()
  const ct = source.get('content-type')
  if (ct) headers.set('content-type', ct)
  return headers
}

async function readForwardBody(req: NextRequest): Promise<{ bodyText: string; contentType: string | null }> {
  const contentType = req.headers.get('content-type')
  if (!contentType) return { bodyText: '', contentType: null }
  const bytes = Buffer.from(await req.arrayBuffer())
  if (bytes.length === 0) return { bodyText: '', contentType }
  return { bodyText: bytes.toString('utf8'), contentType }
}

export async function proxyBmtRequest(method: string, apiPath: string, req?: NextRequest): Promise<NextResponse> {
  try {
    const { bodyText, contentType } = req
      ? await readForwardBody(req)
      : { bodyText: '', contentType: null }

    const pathWithQuery = `/api/accounts/bmt${apiPath}`
    const headers = new Headers()
    if (contentType) headers.set('content-type', contentType)
    const signedHeaders = buildAuthHeaders(method.toUpperCase(), pathWithQuery, bodyText)
    Object.entries(signedHeaders).forEach(([key, value]) => headers.set(key, value))

    const url = `${getApiBaseUrl()}${pathWithQuery}`
    const response = await fetchWithTimeout(url, {
      method,
      headers,
      body: bodyText ? bodyText : undefined,
      cache: 'no-store',
    })
    const responseBody = await response.arrayBuffer()
    return new NextResponse(responseBody, {
      status: response.status,
      headers: copyResponseHeaders(response.headers),
    })
  } catch (err) {
    const { code, message, status } = classifyUpstreamFetchError(err)
    return NextResponse.json({ success: false, message, errorCode: code }, { status })
  }
}

export function buildPath(segment: string, search: string): string {
  return search ? `${segment}${search}` : segment
}
