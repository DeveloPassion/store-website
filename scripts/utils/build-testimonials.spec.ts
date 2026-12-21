import { describe, it, expect } from 'bun:test'
import { buildTestimonials, type TestimonialSourceProduct } from './build-testimonials.js'

const t = (author: string, featured = false, extra = {}) => ({
    author,
    role: 'Dev',
    company: null,
    quote: `Quote of ${author}`,
    featured,
    sourceUrl: null,
    ...extra
})

const products: TestimonialSourceProduct[] = [
    { id: 'b-prod', name: 'B Product', testimonials: [t('Zed'), t('Amy', true)] },
    { id: 'a-prod', name: 'A Product', testimonials: [t('Bob'), t('Cat', true)] },
    { id: 'empty', name: 'Empty', testimonials: [] },
    { id: 'none', name: 'None' }
]

describe('buildTestimonials', () => {
    const out = buildTestimonials(products, 'https://store.example')

    it('emits one entry per testimonial', () => {
        expect(out).toHaveLength(4)
    })

    it('sorts featured first, then by product, then by author', () => {
        expect(out.map((x) => x.author)).toEqual(['Cat', 'Amy', 'Bob', 'Zed'])
    })

    it('fills product fields and the store URL', () => {
        expect(out[0]).toMatchObject({
            productId: 'a-prod',
            productName: 'A Product',
            productUrl: 'https://store.example/product/a-prod'
        })
    })

    it('keeps sourceUrl and null role/company', () => {
        const r = buildTestimonials(
            [
                {
                    id: 'p',
                    name: 'P',
                    testimonials: [t('X', false, { sourceUrl: 'https://x.test', role: null })]
                }
            ],
            'https://s'
        )
        expect(r[0]!.sourceUrl).toBe('https://x.test')
        expect(r[0]!.role).toBeNull()
    })

    it('never leaks avatar or twitter fields', () => {
        const r = buildTestimonials(
            [
                {
                    id: 'p',
                    name: 'P',
                    testimonials: [
                        t('X', false, { avatarUrl: 'a', twitterHandle: 'h', twitterUrl: 'u' })
                    ]
                }
            ],
            'https://s'
        )
        expect(Object.keys(r[0]!).sort()).toEqual([
            'author',
            'company',
            'featured',
            'productId',
            'productName',
            'productUrl',
            'quote',
            'role',
            'sourceUrl'
        ])
    })
})
