// Cloudflare Pages Functions middleware: send every *.pages.dev host (production
// and branch previews) to the same path on the real store domain with a 301.
// Requests on the custom domains pass straight through to the static assets.
import { STORE_ORIGIN } from '../src/lib/store-origin'

const CANONICAL_ORIGIN = STORE_ORIGIN

interface MiddlewareContext {
    request: Request
    next: () => Promise<Response>
}

export const redirectPagesDev = (url: URL): Response | null => {
    if (!url.hostname.endsWith('.pages.dev')) {
        return null
    }
    return Response.redirect(`${CANONICAL_ORIGIN}${url.pathname}${url.search}`, 301)
}

export const onRequest = (context: MiddlewareContext): Promise<Response> | Response => {
    // Fail open: any error in the host check must never break the store
    try {
        const redirect = redirectPagesDev(new URL(context.request.url))
        if (redirect) {
            return redirect
        }
    } catch {
        // fall through to the static assets
    }
    return context.next()
}
