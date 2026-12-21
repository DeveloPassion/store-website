/**
 * Pure builder for dist/testimonials.json (no I/O, so it can be tested).
 * One entry per testimonial: featured first, then by product, then by author.
 * No avatar URL and no Twitter fields on purpose.
 */

export type TestimonialSourceProduct = {
    id: string
    name: string
    testimonials?: Array<{
        author: string
        role: string | null
        company: string | null
        quote: string
        featured: boolean
        sourceUrl: string | null
    }> | null
}

export type PublicTestimonial = {
    productId: string
    productName: string
    productUrl: string
    author: string
    role: string | null
    company: string | null
    quote: string
    featured: boolean
    sourceUrl: string | null
}

export const buildTestimonials = (
    products: TestimonialSourceProduct[],
    storeUrl: string
): PublicTestimonial[] =>
    products
        .flatMap((p) =>
            (p.testimonials ?? []).map(
                (t): PublicTestimonial => ({
                    productId: p.id,
                    productName: p.name,
                    productUrl: `${storeUrl}/product/${p.id}`,
                    author: t.author,
                    role: t.role ?? null,
                    company: t.company ?? null,
                    quote: t.quote,
                    featured: Boolean(t.featured),
                    sourceUrl: t.sourceUrl ?? null
                })
            )
        )
        .sort(
            (a, b) =>
                Number(b.featured) - Number(a.featured) ||
                a.productId.localeCompare(b.productId) ||
                a.author.localeCompare(b.author)
        )
