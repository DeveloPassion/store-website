import { describe, it, expect } from 'bun:test'
import { PINNED_PRODUCT_IDS, pinFirst } from './pinned-products'
import {
    sortProducts,
    sortProductsIntelligently,
    sortFeaturedProducts,
    sortBestValueProducts,
    sortByPriceAsc
} from './product-sort'
import { createMockProduct } from '@/test-utils/mock-product'

const BUNDLE = 'everything-knowledge-bundle'
const STARTER = 'obsidian-starter-kit'

const catalog = () => [
    createMockProduct({
        id: 'other-top',
        featured: true,
        bestValue: true,
        bestseller: true,
        price: 1
    }),
    createMockProduct({
        id: 'other-top-2',
        featured: true,
        bestValue: true,
        bestseller: true,
        price: 2
    }),
    createMockProduct({
        id: STARTER,
        featured: true,
        bestValue: false,
        bestseller: true,
        price: 3
    }),
    createMockProduct({ id: BUNDLE, featured: true, bestValue: true, bestseller: true, price: 4 }),
    createMockProduct({
        id: 'plain',
        featured: false,
        bestValue: true,
        bestseller: false,
        price: 5
    })
]

describe('PINNED_PRODUCT_IDS', () => {
    it('pins the bundle first and the Starter Kit second', () => {
        expect(PINNED_PRODUCT_IDS.slice(0, 2)).toEqual([BUNDLE, STARTER])
    })
})

describe('pinFirst', () => {
    it('moves pinned products to the front in pin order, keeping the rest in order', () => {
        const sorted = pinFirst(catalog(), [BUNDLE, STARTER])
        expect(sorted.map((p) => p.id)).toEqual([
            BUNDLE,
            STARTER,
            'other-top',
            'other-top-2',
            'plain'
        ])
    })

    it('skips a pinned product that is not in the list', () => {
        const without = catalog().filter((p) => p.id !== BUNDLE)
        expect(pinFirst(without).map((p) => p.id)).toEqual([
            STARTER,
            'other-top',
            'other-top-2',
            'plain'
        ])
    })

    it('supports a third pinned id', () => {
        const sorted = pinFirst(catalog(), [BUNDLE, STARTER, 'plain'])
        expect(sorted.map((p) => p.id).slice(0, 3)).toEqual([BUNDLE, STARTER, 'plain'])
    })

    it('does not mutate its input', () => {
        const input = catalog()
        const ids = input.map((p) => p.id)
        pinFirst(input)
        expect(input.map((p) => p.id)).toEqual(ids)
    })
})

describe('pinned order in the default sorts', () => {
    // Run many times: the tiers shuffle at random
    const RUNS = 50

    it('sortProductsIntelligently puts the bundle first and the Starter Kit second', () => {
        for (let i = 0; i < RUNS; i++) {
            const ids = sortProductsIntelligently(catalog()).map((p) => p.id)
            expect(ids.slice(0, 2)).toEqual([BUNDLE, STARTER])
        }
    })

    it('sortFeaturedProducts puts the bundle first and the Starter Kit second', () => {
        for (let i = 0; i < RUNS; i++) {
            const ids = sortFeaturedProducts(catalog()).map((p) => p.id)
            expect(ids.slice(0, 2)).toEqual([BUNDLE, STARTER])
        }
    })

    it('sortBestValueProducts puts the bundle first', () => {
        for (let i = 0; i < RUNS; i++) {
            expect(sortBestValueProducts(catalog())[0]!.id).toBe(BUNDLE)
        }
    })

    it('sortProducts featured sort is pinned, other sorts are not', () => {
        for (let i = 0; i < RUNS; i++) {
            expect(
                sortProducts(catalog(), 'featured')
                    .slice(0, 2)
                    .map((p) => p.id)
            ).toEqual([BUNDLE, STARTER])
        }
        expect(sortProducts(catalog(), 'price-asc').map((p) => p.id)).toEqual(
            sortByPriceAsc(catalog()).map((p) => p.id)
        )
        expect(sortProducts(catalog(), 'price-asc')[0]!.id).toBe('other-top')
    })

    it('a pinned product filtered out of the list does not appear', () => {
        const filtered = catalog().filter((p) => p.id !== BUNDLE)
        const ids = sortProductsIntelligently(filtered).map((p) => p.id)
        expect(ids).not.toContain(BUNDLE)
        expect(ids[0]).toBe(STARTER)
        expect(sortFeaturedProducts(filtered).map((p) => p.id)).not.toContain(BUNDLE)
    })

    it('a pinned product that is not featured does not enter the featured list', () => {
        const list = catalog().map((p) => (p.id === STARTER ? { ...p, featured: false } : p))
        const ids = sortFeaturedProducts(list).map((p) => p.id)
        expect(ids).not.toContain(STARTER)
        expect(ids[0]).toBe(BUNDLE)
    })
})
