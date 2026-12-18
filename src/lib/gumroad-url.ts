import type { Product, ProductVariant, PaymentFrequency } from '@/schemas/product.schema'
import { getCurrentPromotionDiscountCode } from '@/lib/promotion'

export interface GumroadUrlOptions {
    variantId?: string | null
    quantity?: number
    paymentFrequency?: PaymentFrequency | null
    discountCode?: string
    wanted?: boolean
    /** Set to false for a product that is not sold on Gumroad: the URL is returned unchanged */
    isGumroadProduct?: boolean
}

/**
 * Build a Gumroad purchase URL with required parameters
 * @param url - Base Gumroad URL
 * @param options - Optional parameters to add to the URL
 * @returns Complete Gumroad URL with parameters
 */
export const buildGumroadUrl = (
    url: string | undefined,
    options: GumroadUrlOptions = {}
): string => {
    if (!url) {
        return '#'
    }

    const {
        variantId,
        quantity = 1,
        paymentFrequency,
        discountCode,
        wanted = true,
        isGumroadProduct = true
    } = options

    // Not a Gumroad product: the Gumroad parameters mean nothing there
    if (!isGumroadProduct) {
        return url
    }

    // Split URL into base and fragment
    const [baseUrl = '', fragment] = url.split('#')

    // Parse existing query parameters
    const urlObj = new URL(baseUrl)
    const params = urlObj.searchParams

    // Add parameters
    if (wanted) {
        params.set('wanted', 'true')
    }

    params.set('quantity', quantity.toString())

    if (variantId) {
        // Using Gumroad's variant parameter
        params.set('variant', variantId)
    }

    if (paymentFrequency && paymentFrequency !== 'one-time') {
        // Using Gumroad's boolean frequency parameters
        // Confirmed working: monthly=true, quarterly=true, yearly=true, every_two_years=true
        switch (paymentFrequency) {
            case 'monthly':
                params.set('monthly', 'true')
                break
            case 'quarterly':
                params.set('quarterly', 'true')
                break
            case 'yearly':
                params.set('yearly', 'true')
                break
            case 'biennial':
                params.set('every_two_years', 'true')
                break
        }
    }

    if (discountCode) {
        params.set('offer_code', discountCode)
    }

    const finalUrl = urlObj.toString()

    // Reattach fragment if it exists
    return fragment ? `${finalUrl}#${fragment}` : finalUrl
}

/**
 * Helper to build Gumroad URL from product and variant selection
 * @param product - The product
 * @param selectedVariant - Optional selected variant
 * @param selectedFrequency - Optional selected payment frequency
 * @param discountCode - Optional discount code (sent as offer_code)
 * @returns Complete Gumroad URL with appropriate parameters
 */
export const buildGumroadUrlFromProduct = (
    product: Product,
    selectedVariant?: ProductVariant,
    selectedFrequency?: PaymentFrequency,
    discountCode?: string
): string => {
    const variant = selectedVariant || product.variants?.[0]
    const url = variant?.gumroadUrl || product.gumroadUrl

    return buildGumroadUrl(url, {
        discountCode,
        variantId: variant?.gumroadVariantId,
        paymentFrequency:
            selectedFrequency ||
            variant?.paymentFrequency ||
            product.defaultPaymentFrequency ||
            undefined,
        quantity: 1,
        wanted: true,
        isGumroadProduct: product.isGumroadProduct
    })
}

/**
 * Buy link for a product: same as buildGumroadUrlFromProduct, plus the discount code of the
 * current promotion when the promotion window is active and the promotion covers the product/variant
 */
export const buildGumroadBuyUrl = (
    product: Product,
    selectedVariant?: ProductVariant,
    selectedFrequency?: PaymentFrequency
): string => {
    const variant = selectedVariant || product.variants?.[0] || null
    return buildGumroadUrlFromProduct(
        product,
        selectedVariant,
        selectedFrequency,
        getCurrentPromotionDiscountCode(product, variant)
    )
}

/**
 * Extra attributes of a buy link. A Gumroad product opens the Gumroad overlay checkout
 * (nofollow: crawlers must not follow checkout links);
 * a product that is not sold on Gumroad links to its own page, in a new tab.
 */
export const getBuyLinkProps = (
    product: Pick<Product, 'isGumroadProduct'>
):
    | { 'data-gumroad-overlay-checkout': 'true'; 'rel': 'nofollow' }
    | { target: '_blank'; rel: 'noopener' } =>
    product.isGumroadProduct === false
        ? { target: '_blank', rel: 'noopener' }
        : { 'data-gumroad-overlay-checkout': 'true', 'rel': 'nofollow' }
