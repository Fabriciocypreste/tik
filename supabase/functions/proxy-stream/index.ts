import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, range',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS, HEAD',
  'Access-Control-Expose-Headers': 'content-length, content-range, accept-ranges',
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const url = new URL(req.url)
    const targetUrl = url.searchParams.get('url')
    
    if (!targetUrl) {
      return new Response('Missing url parameter', { 
        status: 400, 
        headers: corsHeaders 
      })
    }

    console.log('Proxying request to:', targetUrl)

    // Forward headers from original request
    const forwardHeaders: Record<string, string> = {}
    
    // Copy relevant headers
    const headersToForward = ['user-agent', 'referer', 'range', 'accept']
    headersToForward.forEach(header => {
      const value = req.headers.get(header)
      if (value) {
        forwardHeaders[header] = value
      }
    })

    // Make request to target URL
    const response = await fetch(targetUrl, {
      method: req.method,
      headers: forwardHeaders,
    })

    if (!response.ok) {
      console.error(`Target server returned ${response.status}: ${response.statusText}`)
      return new Response(`Proxy Error: ${response.status} ${response.statusText}`, {
        status: response.status,
        headers: corsHeaders
      })
    }

    // Get content type from response
    const contentType = response.headers.get('content-type') || 'application/vnd.apple.mpegurl'
    
    // Prepare response headers
    const responseHeaders = {
      ...corsHeaders,
      'Content-Type': contentType,
    }

    // Forward specific headers if they exist
    const headersToReturn = [
      'content-length', 
      'content-range', 
      'accept-ranges',
      'cache-control',
      'expires',
      'last-modified',
      'etag'
    ]
    
    headersToReturn.forEach(header => {
      const value = response.headers.get(header)
      if (value) {
        responseHeaders[header] = value
      }
    })

    // For M3U8 files, modify content to use proxy for segment URLs
    if (contentType.includes('mpegurl') || contentType.includes('m3u8')) {
      const text = await response.text()
      const baseUrl = targetUrl.substring(0, targetUrl.lastIndexOf('/') + 1)
      
      // Replace relative URLs with proxied URLs
      const modifiedContent = text.replace(
        /^(?!https?:\/\/|#)(.+\.ts)$/gm,
        (match, segmentUrl) => {
          const fullSegmentUrl = new URL(segmentUrl, baseUrl).href
          return `${url.origin}/functions/v1/proxy-stream?url=${encodeURIComponent(fullSegmentUrl)}`
        }
      )
      
      return new Response(modifiedContent, {
        status: response.status,
        headers: responseHeaders
      })
    }

    // For other content types, return as stream
    return new Response(response.body, {
      status: response.status,
      headers: responseHeaders
    })

  } catch (error) {
    console.error('Proxy error:', error)
    return new Response(`Proxy Error: ${error.message}`, {
      status: 502,
      headers: corsHeaders
    })
  }
})