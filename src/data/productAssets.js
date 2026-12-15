import produkPkeFull from '../assets/produk/produk-1.webp'
import produkBriketFull from '../assets/produk/produk-2.webp'
import produkCharcoalFull from '../assets/produk/produk-3.webp'
import produkAgarwoodFull from '../assets/produk/produk-4.webp'
import produkGreenbeansFull from '../assets/produk/produk-5.webp'

import produkPkeSm from '../assets/produk/produk-1-sm.webp'
import produkBriketSm from '../assets/produk/produk-2-sm.webp'
import produkCharcoalSm from '../assets/produk/produk-3-sm.webp'
import produkAgarwoodSm from '../assets/produk/produk-4-sm.webp'
import produkGreenbeansSm from '../assets/produk/produk-5-sm.webp'

const BUILTIN_ASSET_MAP = {
  'builtin:pke': {
    full: produkPkeFull,
    thumb: produkPkeSm,
    cardVariant: 'zefa-product-img--framed h-full w-full object-cover object-center',
  },
  'builtin:greenbeans': {
    full: produkGreenbeansFull,
    thumb: produkGreenbeansSm,
    cardVariant: 'zefa-product-img--cutout h-full w-full object-contain',
  },
  'builtin:agarwood': {
    full: produkAgarwoodFull,
    thumb: produkAgarwoodSm,
    cardVariant: 'zefa-product-img--cutout-lg h-full w-full object-contain',
  },
  'builtin:charcoal': {
    full: produkCharcoalFull,
    thumb: produkCharcoalSm,
    cardVariant: 'zefa-product-img--cutout-md h-full w-full object-contain',
  },
  'builtin:briket': {
    full: produkBriketFull,
    thumb: produkBriketSm,
    cardVariant: 'zefa-product-img--cutout-lg h-full w-full object-contain',
  },
}

export function resolveProductImage(imageRef, { thumb = false } = {}) {
  if (!imageRef) return ''
  const builtIn = BUILTIN_ASSET_MAP[imageRef]
  if (builtIn) {
    return thumb ? builtIn.thumb : builtIn.full
  }
  return imageRef
}

export function resolveProductCardVariant(product) {
  const builtIn = BUILTIN_ASSET_MAP[product?.image]
  if (builtIn) return builtIn.cardVariant
  return product?.imageMode === 'cover'
    ? 'zefa-product-img--framed h-full w-full object-cover object-center'
    : 'zefa-product-img--cutout h-full w-full object-contain'
}
