#!/usr/bin/env bun
/**
 * Generates dist/testimonials.json: every testimonial of the catalog, in a
 * public, flat form for downstream sites (developassion.be).
 *
 * Source: src/data/products.json (aggregated, holds product.testimonials)
 * Output: dist/testimonials.json
 */

import { STORE_ORIGIN } from '../../src/lib/store-origin.js'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import { buildTestimonials, type TestimonialSourceProduct } from './build-testimonials.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

const SRC = join(__dirname, '../../src/data/products.json')
const OUT_DIR = join(__dirname, '../../dist')
const OUT = join(OUT_DIR, 'testimonials.json')

const STORE_URL = STORE_ORIGIN

if (!existsSync(SRC)) {
    console.error(
        `missing ${SRC} — run \`bun run aggregate:products\` first (the build script does this for you)`
    )
    process.exit(1)
}

const products: TestimonialSourceProduct[] = JSON.parse(readFileSync(SRC, 'utf-8'))
const testimonials = buildTestimonials(
    products.filter((p) => p.id && p.name),
    STORE_URL
)

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true })

writeFileSync(
    OUT,
    JSON.stringify(
        {
            generatedAt: new Date().toISOString(),
            count: testimonials.length,
            testimonials
        },
        null,
        2
    )
)

console.log(`✓ generated ${OUT} (${testimonials.length} testimonials)`)
