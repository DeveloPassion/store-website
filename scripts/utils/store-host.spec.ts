import { describe, it, expect } from 'bun:test'
import { existsSync, readFileSync, readdirSync, statSync } from 'fs'
import { join } from 'path'
import { STORE_ORIGIN } from '../../src/lib/store-origin'

const ROOT = join(import.meta.dir, '..', '..')
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf-8')

const BARE_HOST = /https:\/\/store\.dsebastien\.net/

const walk = (dir: string, out: string[] = []): string[] => {
    for (const name of readdirSync(dir)) {
        const full = join(dir, name)
        if (statSync(full).isDirectory()) walk(full, out)
        else out.push(full)
    }
    return out
}

describe('one store host', () => {
    it('is the host the store really serves', () => {
        expect(STORE_ORIGIN).toBe('https://www.store.dsebastien.net')
    })

    it('no source file writes the redirecting bare host', () => {
        const dirs = ['src', 'scripts', 'functions', 'public']
        const offenders = dirs
            .flatMap((d) => walk(join(ROOT, d)))
            .filter((f) => /\.(ts|tsx|json|html|txt|xml)$/.test(f))
            .filter((f) => !/(store-host|markdown-content)\.spec\.tsx?$/.test(f))
            .filter((f) => BARE_HOST.test(readFileSync(f, 'utf-8')))
        expect(offenders).toEqual([])
    })

    it.each([
        'scripts/utils/generate-products-light.ts',
        'scripts/utils/generate-testimonials.ts',
        'scripts/utils/generate-sitemap.ts',
        'scripts/utils/generate-rss-feed.ts',
        'scripts/utils/generate-llms-txt.ts',
        'scripts/utils/generate-static-pages.ts',
        'src/lib/update-meta-tags.ts'
    ])('%s takes the host from the shared constant', (file) => {
        expect(read(file)).toContain('STORE_ORIGIN')
    })

    it('the canonical and Open Graph tags of index.html use the host', () => {
        const html = read('src/index.html')
        expect(html).toContain(`<link rel="canonical" href="${STORE_ORIGIN}/" />`)
        expect(html).toContain(`<meta property="og:url" content="${STORE_ORIGIN}/" />`)
    })

    describe('generated files (when present)', () => {
        const generated: Array<[string, string]> = [
            ['dist/products-light.json', 'products-light.json'],
            ['dist/sitemap.xml', 'sitemap'],
            ['dist/feed.xml', 'RSS feed'],
            ['dist/llms.txt', 'llms.txt']
        ]
        for (const [rel, label] of generated) {
            const path = join(ROOT, rel)
            it.skipIf(!existsSync(path))(`${label} names no bare host and uses the host`, () => {
                const text = readFileSync(path, 'utf-8')
                expect(BARE_HOST.test(text)).toBe(false)
                expect(text).toContain(STORE_ORIGIN)
            })
        }

        const lightPath = join(ROOT, 'dist/products-light.json')
        it.skipIf(!existsSync(lightPath))('feed hrefs on the store use the host', () => {
            const feed = JSON.parse(readFileSync(lightPath, 'utf-8')) as {
                products: Array<{ href: string }>
            }
            for (const p of feed.products) {
                if (/^https:\/\/(www\.)?store\.dsebastien\.net/.test(p.href)) {
                    expect(p.href.startsWith(`${STORE_ORIGIN}/`)).toBe(true)
                }
            }
        })
    })
})
