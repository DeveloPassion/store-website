#!/usr/bin/env bun
/**
 * Generates llms.txt - a machine-readable summary for AI crawlers.
 * This file helps LLMs understand the site structure and content.
 */

import { STORE_ORIGIN } from '../../src/lib/store-origin.js'
import { readFileSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import type { AggregatedProduct, Product } from '../../src/schemas/product.schema.js'
import type { Category } from '../../src/schemas/category.schema.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Load products data (aggregated products.json with salesCopy nested object)
const productsJsonPath = join(__dirname, '../../src/data/products.json')
const productsData: AggregatedProduct[] = JSON.parse(readFileSync(productsJsonPath, 'utf-8'))

// Load categories data
const categoriesJsonPath = join(__dirname, '../../src/data/categories.json')
const categoriesData: Category[] = JSON.parse(readFileSync(categoriesJsonPath, 'utf-8'))

// Get unique main categories
const mainCategories = Array.from(new Set(productsData.map((p) => p.mainCategory))).sort()

// Count tags
const tagCounts = new Map<string, number>()
productsData.forEach((product) => {
    product.tags.forEach((tag) => {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1)
    })
})

// Sort tags by count
const topTags = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)

// Group products by mainCategory
const productsByCategory = new Map<string, Product[]>()
mainCategories.forEach((category) => {
    productsByCategory.set(
        category,
        productsData.filter((p) => p.mainCategory === category)
    )
})

// Generate llms.txt content
const content = `# Knowledge Forge

> A collection of ${productsData.length} professional products for knowledge workers and content creators.

## About
Author: Sébastien Dubois
Website: https://dsebastien.net
Newsletter: https://dsebastien.net/newsletter
Store: ${STORE_ORIGIN}

## Content Structure
- / - Homepage with products
- /products - All products page
- /featured - Featured products page
- /best-value - Best value products page
- /best-sellers - Bestseller products page
- /wishlist - User's saved products wishlist
- /testimonials - All customer testimonials from all products
- /success-stories - Curated featured testimonials and success stories
- /compare - Compare products side-by-side
- /quiz - Product recommendation quiz to find the perfect match
- /product/{id} - Individual product pages
- /tags - Browse all tags
- /tags/{name} - Tag pages showing related products
- /categories - Browse all categories
- /categories/{id} - Category pages showing related products
- /help - Help and support page
- /faq - Frequently asked questions about the store and Gumroad integration

## Product Categories
${mainCategories
    .map((category) => {
        const count = productsByCategory.get(category)?.length || 0
        const categoryName = category
            .split('-')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
        return `- ${categoryName} (${count} products)`
    })
    .join('\n')}

## Key Tags
${topTags.map(([tag, count]) => `- ${tag} (${count} products)`).join('\n')}

## Categories
${categoriesData.map((cat) => `- ${cat.name} (${cat.id})`).join('\n')}

## Products Overview

${mainCategories
    .map((category) => {
        const categoryProducts = productsByCategory.get(category) || []
        const categoryName = category
            .split('-')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
        return `### ${categoryName}
${categoryProducts
    .map(
        (product) => `- **${product.name}**: ${product.salesCopy.tagline}
  Price: ${product.priceDisplay}
  URL: ${STORE_ORIGIN}/product/${product.id}`
    )
    .join('\n')}`
    })
    .join('\n\n')}

## Data Access
- Products JSON: /src/data/products.json

## Contact
- Author: Sébastien Dubois (https://dsebastien.net)
- GitHub: https://github.com/dsebastien
- LinkedIn: https://www.linkedin.com/in/sebastiend/
`

// Write to dist folder
const distDir = join(__dirname, '../../dist')
writeFileSync(join(distDir, 'llms.txt'), content)
console.log(`✓ llms.txt generated with ${productsData.length} products`)
