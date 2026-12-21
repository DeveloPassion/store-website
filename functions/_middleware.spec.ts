import { describe, it, expect } from 'bun:test'
import { onRequest, redirectPagesDev } from './_middleware'

describe('redirectPagesDev', () => {
    it('redirects the production pages.dev host with path and query', () => {
        const res = redirectPagesDev(new URL('https://store-website-bt2.pages.dev/product/x?a=1'))
        expect(res?.status).toBe(301)
        expect(res?.headers.get('location')).toBe('https://www.store.dsebastien.net/product/x?a=1')
    })

    it('redirects branch preview hosts', () => {
        const res = redirectPagesDev(new URL('https://feat-x.store-website-bt2.pages.dev/'))
        expect(res?.status).toBe(301)
        expect(res?.headers.get('location')).toBe('https://www.store.dsebastien.net/')
    })

    it('leaves the custom domains alone', () => {
        expect(redirectPagesDev(new URL('https://www.store.dsebastien.net/'))).toBeNull()
        expect(redirectPagesDev(new URL('https://www.store.dsebastien.net/x'))).toBeNull()
    })

    it('does not match a look-alike host', () => {
        expect(redirectPagesDev(new URL('https://evilpages.dev.example.com/'))).toBeNull()
    })

    it('passes custom domain requests to next() untouched', async () => {
        const next = async () => new Response('asset')
        const res = await onRequest({
            request: new Request('https://www.store.dsebastien.net/x'),
            next
        })
        expect(res.status).toBe(200)
        expect(await res.text()).toBe('asset')
    })

    it('fails open when the request URL cannot be parsed', async () => {
        const next = async () => new Response('asset')
        const request = { url: 'not a url' } as unknown as Request
        const res = await onRequest({ request, next })
        expect(await res.text()).toBe('asset')
    })
})
