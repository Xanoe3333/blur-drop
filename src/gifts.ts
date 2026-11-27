
export type GiftOffer = {
  market: 'telegram' | 'fragment' | 'portals'
  price: number
  currency: 'GRAM' | 'STARS'
  rub: number | null
  lots: number | null
  url: string | null
  updated_at: string
}

export type GiftPrice = {
  market: string
  price: number
  currency: 'GRAM' | 'STARS'
  rub: number | null
  lots: number | null
  url: string | null
  updated_at: string
} | null

export type GiftModel = {
  slug: string
  name: string
  kind?: string
  rarity_pct?: number
  rarity_permille?: number
  issued?: number
  image?: string
  url?: string
  floor?: GiftPrice
  offers?: GiftOffer[]
}

export type Gift = {
  slug: string
  name: string
  url: string
  image?: string
  models?: GiftModel[]
  models_count: number
  issued: number
  supply: number | null
  floor: GiftPrice
  offers: GiftOffer[]
  updated_at: string
}

export type GiftsResponse = {
  docs: string
  count: number
  rates: {
    gram_rub: number
    star_rub: number
  }
  gifts: Gift[]
}

export async function fetchGifts(): Promise<GiftsResponse> {
  const response = await fetch('https://starprice.net/api/v1/gifts')

  if (!response.ok) {
    throw new Error('Failed to load Telegram gifts')
  }

  const data: GiftsResponse = await response.json()

  const giftsWithImages = await Promise.all(
    data.gifts.map(async (gift) => {
      try {
        const detailsResponse = await fetch(
          `https://starprice.net/api/v1/gifts/${encodeURIComponent(gift.slug)}`
        )

        if (!detailsResponse.ok) return gift

        const details = await detailsResponse.json()
        console.log('GIFT DETAILS:', gift.slug, details)

        return {
          ...gift,
          image: details.image,
          models: details.models ?? [],
        }
      } catch {
        return gift
      }
    })
  )

  const featuredSlugs = new Set(
    [...giftsWithImages]
      .sort((a, b) => b.models_count - a.models_count)
      .slice(0, 3)
      .map((gift) => gift.slug)
  )

  const giftsWithModelImages = await Promise.all(
    giftsWithImages.map(async (gift) => {
      if (!featuredSlugs.has(gift.slug)) return gift

      const modelsWithImages = await Promise.all(
(gift.models ?? []).slice(0, 4).map(async (model: GiftModel) => {          try {
            const modelResponse = await fetch(
              `https://starprice.net/api/v1/gifts/${encodeURIComponent(gift.slug)}/${encodeURIComponent(model.slug)}`
            )

            if (!modelResponse.ok) return model

            const modelData = await modelResponse.json()

            return {
              ...model,
              ...modelData.model,
            }
          } catch {
            return model
          }
        })
      )

      return {
        ...gift,
        models: modelsWithImages,
      }
    })
  )

  return {
    ...data,
    gifts: giftsWithModelImages,
  }
}
