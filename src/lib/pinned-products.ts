import type { Product } from '@/schemas/product.schema'

/**
 * Products that always come first, in this order, in every list sorted by the default
 * (featured) order. Everything else keeps the tier order and the shuffle.
 * To pin one more product, add its id at the end of this list.
 */
export const PINNED_PRODUCT_IDS: readonly string[] = [
    'everything-knowledge-bundle',
    'obsidian-starter-kit'
]

/**
 * Move the pinned products to the front, in the order of PINNED_PRODUCT_IDS.
 * A pinned product that is not in the list stays out of it; the rest keeps its order.
 * @param products - Products already sorted by the default order
 * @param pinnedIds - Ids to pin (defaults to PINNED_PRODUCT_IDS)
 */
export function pinFirst(
    products: Product[],
    pinnedIds: readonly string[] = PINNED_PRODUCT_IDS
): Product[] {
    const pinned: Product[] = []
    for (const id of pinnedIds) {
        const product = products.find((p) => p.id === id)
        if (product) pinned.push(product)
    }
    if (pinned.length === 0) return products
    const pinnedSet = new Set(pinned)
    return [...pinned, ...products.filter((p) => !pinnedSet.has(p))]
}
