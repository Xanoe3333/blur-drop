
import { useEffect, useState } from 'react'
import { fetchGifts, type Gift } from './gifts'
import './App.css'
import WalletPanel from './WalletPanel'


const nfts = [
  {
    id: '001',
    name: 'Blur Genesis',
    collection: 'BLUR DROP ORIGINALS',
    rarity: 'LEGENDARY',
    color: 'art-one',
    description: 'The first collectible from the BLUR DROP universe.',
    attributes: [
      { trait: 'Edition', value: 'Genesis' },
      { trait: 'Element', value: 'Digital' },
      { trait: 'Class', value: 'Legendary' },
    ],
  },
  {
    id: '002',
    name: 'Digital Motion',
    collection: 'BLUR DROP ORIGINALS',
    rarity: 'RARE',
    color: 'art-two',
    description: 'A digital object inspired by movement and technology.',
    attributes: [
      { trait: 'Edition', value: 'Motion' },
      { trait: 'Element', value: 'Energy' },
      { trait: 'Class', value: 'Rare' },
    ],
  },
  {
    id: '003',
    name: 'Into The Void',
    collection: 'BLUR DROP ORIGINALS',
    rarity: 'EPIC',
    color: 'art-three',
    description: 'An exploration of digital space and the unknown.',
    attributes: [
      { trait: 'Edition', value: 'Void' },
      { trait: 'Element', value: 'Space' },
      { trait: 'Class', value: 'Epic' },
    ],
  },
]
type GiftHistoryPoint = {
  date: string
  fragment: number | null
  portals: number | null
}

function App() {const [giftMarket, setGiftMarket] = useState('all')
  const [gifts, setGifts] = useState<Gift[]>([])
  const [featuredPage, setFeaturedPage] = useState(0)
const [lastUpdated, setLastUpdated] = useState('')
  const [giftsLoading, setGiftsLoading] = useState(true)
  const [giftsError, setGiftsError] = useState('')
  const [activeTab, setActiveTab] = useState<'home' | 'gifts'>('home')
const [selectedGift, setSelectedGift] = useState<Gift | null>(null)
const [selectedMarket, setSelectedMarket] = useState('telegram')
const [giftHistory, setGiftHistory] = useState<GiftHistoryPoint[]>([])
const [historyLoading, setHistoryLoading] = useState(false)
const [giftSearch, setGiftSearch] = useState('')

const [giftSort, setGiftSort] = useState('default')
useEffect(() => {
  fetchGifts()
.then((data) => {
  setGifts(data.gifts)
  setLastUpdated(new Date().toLocaleTimeString('ru-RU'))
})    .catch(() => setGiftsError('Не удалось загрузить подарки'))
    .finally(() => setGiftsLoading(false))
}, [])

useEffect(() => {
  if (!selectedGift) {
    setGiftHistory([])
    return
  }

  setHistoryLoading(true)

  fetch(
    `https://starprice.net/api/v1/gifts/${encodeURIComponent(selectedGift.slug)}?models=0&history=1`
  )
    .then((response) => {
      if (!response.ok) {
        throw new Error('History unavailable')
      }
      return response.json()
    })
    .then((data) => {
      setGiftHistory(data.history ?? [])
    })
    .catch(() => {
      setGiftHistory([])
    })
    .finally(() => {
      setHistoryLoading(false)
    })
}, [selectedGift])

  const [selectedNFT, setSelectedNFT] = useState<(typeof nfts)[number] | null>(null)


 
const historyValues = giftHistory.flatMap((point) =>
  [point.fragment, point.portals].filter(
    (value): value is number => value !== null
  )
)

const historyMin = historyValues.length
  ? Math.min(...historyValues)
  : 0

const historyMax = historyValues.length
  ? Math.max(...historyValues)
  : 0

const historyRange = historyMax - historyMin || 1
const topSellingGifts = [...gifts]
  .sort((a, b) => b.models_count - a.models_count)
  .slice(0, 3)
const filteredGifts = gifts
  .filter((gift) =>
    gift.name.toLowerCase().includes(giftSearch.toLowerCase())
  )
  .filter((gift) =>
    giftMarket === 'all'
      ? true
      : gift.offers.some((offer) => offer.market === giftMarket)
  )
  .sort((a, b) => {
    if (giftSort === 'cheap') {
      return (a.floor?.rub ?? Infinity) - (b.floor?.rub ?? Infinity)
    }

    if (giftSort === 'expensive') {
      return (b.floor?.rub ?? -Infinity) - (a.floor?.rub ?? -Infinity)
    }

    if (giftSort === 'name') {
      return a.name.localeCompare(b.name)
    }

    return 0
  })
  useEffect(() => {
  const timer = setInterval(() => {
    setFeaturedPage((page) => page + 1)
  }, 120000)

  return () => clearInterval(timer)
}, [])
const featuredModels = gifts
  .flatMap((gift) =>
    (gift.models ?? []).map((model) => ({
      gift,
      model,
    }))
  )
  .filter(({ model }) => Boolean(model.image))

const featuredPageStart =
  (featuredPage * 12) % Math.max(featuredModels.length, 1)
  const featuredPageModels = featuredModels.length
  ? Array.from(
      { length: Math.min(12, featuredModels.length) },
      (_, index) =>
        featuredModels[
          (featuredPageStart + index) % featuredModels.length
        ]
    )
  : []
  return (
  <main className="app">

    {activeTab === 'gifts' && (
  <section className="gifts-catalog">
      <h2>TELEGRAM GIFTS</h2>
      <p>PUBLIC MARKET DATA</p>

      {giftsLoading && <p>Загружаем подарки...</p>}
      {giftsError && <p>{giftsError}</p>}

      {!giftsLoading && !giftsError && (
  <>
    <div className="market-filters">
      {[
        { id: 'all', label: 'ALL MARKETS' },
        { id: 'telegram', label: 'TELEGRAM' },
        { id: 'fragment', label: 'FRAGMENT' },
        { id: 'portals', label: 'PORTALS' },
      ].map((market) => (
        <button
          key={market.id}
          className={
            giftMarket === market.id
              ? 'market-filter active'
              : 'market-filter'
          }
          onClick={() => setGiftMarket(market.id)}
        >
          {market.label}
        </button>
      ))}
    </div>

  
  <div className="gift-controls">
  <input
    className="gift-search"
    type="text"
    placeholder="Search gifts..."
    value={giftSearch}
    onChange={(event) => setGiftSearch(event.target.value)}
  />

  <select
    className="gift-sort"
    value={giftSort}
    onChange={(event) => setGiftSort(event.target.value)}
  >
    <option value="default">Default order</option>
    <option value="cheap">Price: low to high</option>
    <option value="expensive">Price: high to low</option>
    <option value="name">Name: A–Z</option>
  </select>
</div>

<p className="gift-results-count">
  {filteredGifts.length} GIFTS FOUND
</p>
        
        <div className="gifts-grid">
          {filteredGifts.map((gift) => (
            <article
  className="gift-card"
  key={gift.slug}
  onClick={() => {
  setSelectedGift(gift)
  setSelectedMarket('telegram')
}}
  role="button"
  tabIndex={0}
>
              {gift.image ? (
  <img
    src={gift.image}
    alt={gift.name}
    className="gift-image"
    loading="lazy"
    onError={(event) => {
      event.currentTarget.style.display = 'none'
    }}
  />
) : (
  <div className="gift-image-placeholder">
    IMAGE UNAVAILABLE
  </div>
)}


<h3 className="gift-name">{gift.name}</h3>

<div className="gift-stats">
  <span>MODELS</span>
  <b>{gift.models_count}</b>
  <span>ISSUED</span>
  <b>{gift.issued.toLocaleString('ru-RU')}</b>
</div>

{gift.floor && (
  <div className="gift-price">
    <span>FLOOR PRICE</span>
    <strong>
      {gift.floor.price.toLocaleString('ru-RU')} {gift.floor.currency}
    </strong>
    {gift.floor.rub != null && (
      <small>
        ≈ {gift.floor.rub.toLocaleString('ru-RU')} RUB
      </small>
    )}
  </div>
)}

<a
  className="gift-open"
  href={gift.url}
  target="_blank"
  rel="noreferrer"
>
  VIEW GIFT ↗
</a>

            </article>
          ))}
                </div>
      </>
      )}
    </section>
)}
 
{selectedGift && (
  <div className="gift-modal" onClick={() => setSelectedGift(null)}>
    <div
      className="gift-modal-content"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        className="gift-modal-close"
        onClick={() => setSelectedGift(null)}
      >
        ×
      </button>

      {selectedGift.image && (
        <img
          src={selectedGift.image}
          alt={selectedGift.name}
          className="gift-modal-image"
        />
      )}

      <div className="tag">BLUR DROP MARKET</div>
      <h2>{selectedGift.name}</h2>

      <div className="gift-detail-stats">
        <div>
          <span>MODELS</span>
          <strong>{selectedGift.models_count}</strong>
        </div>
        <div>
          <span>ISSUED</span>
          <strong>{selectedGift.issued.toLocaleString('ru-RU')}</strong>
        </div>
      </div>


<h3>SELECT MARKET</h3>

<div className="market-tabs">
  {['telegram', 'fragment', 'portals'].map((market) => (
    <button
      key={market}
      className={selectedMarket === market ? 'market-tab active' : 'market-tab'}
      onClick={() => setSelectedMarket(market)}
    >
      {market.toUpperCase()}
    </button>
  ))}
</div>

<h3>MARKET PRICES</h3>
<div className="market-live">
  <span className="live-dot"></span>
  LIVE MARKET DATA
  <span className="market-updated">
    UPDATED: {new Date(selectedGift.updated_at).toLocaleString('ru-RU')}
  </span>
</div>

      
{selectedGift.offers
  .filter((offer) => offer.market === selectedMarket)
  .map((offer) => (
    <div className="offer-row" key={offer.market}>
      <div>
        <strong>{offer.market.toUpperCase()}</strong>
        <small>
          {offer.lots ?? '—'} listings
        </small>
      </div>
      <div className="offer-price">
  <strong>
    {offer.price.toLocaleString('ru-RU')} {offer.currency}
  </strong>

  {offer.rub != null && (
    <small>
      ≈ {offer.rub.toLocaleString('ru-RU')} RUB
    </small>
  )}
</div>
    </div>
  ))}

{!selectedGift.offers.some((offer) => offer.market === selectedMarket) && (
  <p className="demo-notice">No offers available on this market.</p>
)}

<div className="history-section">
  <h3>PRICE HISTORY — 30 DAYS</h3>

  {historyLoading ? (
    <p className="demo-notice">Loading price history...</p>
  ) : giftHistory.length === 0 ? (
    <p className="demo-notice">No historical data available.</p>
  ) : (
    <>
      <div className="history-legend">
        <span>● Fragment</span>
        <span>● Portals</span>
      </div>

      <div className="history-chart">
        {giftHistory.map((point, index) => (
          <div className="history-column" key={`${point.date}-${index}`}>
            {point.fragment !== null && (
              <div
                className="history-bar fragment-bar"
                style={{
                  height: `${Math.max(5, ((point.fragment - historyMin) / historyRange) * 100)}%`,
                }}
                title={`Fragment: ${point.fragment} GRAM`}
              />
            )}

            {point.portals !== null && (
              <div
                className="history-bar portals-bar"
                style={{
                  height: `${Math.max(5, ((point.portals - historyMin) / historyRange) * 100)}%`,
                }}
                title={`Portals: ${point.portals} GRAM`}
              />
            )}
          </div>
        ))}
      </div>

      <div className="history-labels">
        <span>{giftHistory[0].date}</span>
        <span>{giftHistory[giftHistory.length - 1].date}</span>
      </div>

      <p className="demo-notice">
        Historical minimum prices · GRAM
      </p>
    </>
  )}
</div>


      <button
        className="gift-buy-demo"
        onClick={() => alert('DEMO MODE — real purchases are disabled')}
      >
        BUY — DEMO MODE
      </button>

      <p className="demo-notice">
        Demo interface. No real payment or NFT transfer.
      </p>
    </div>
  </div>
)}
   
<header className="navbar">
  <div className="logo">BLUR<span>DROP</span></div>

  <nav className="nav-tabs">
    <button
      className={activeTab === 'home' ? 'tab-button active' : 'tab-button'}
      onClick={() => setActiveTab('home')}
    >
      HOME
    </button>

    <button
      className={activeTab === 'gifts' ? 'tab-button active' : 'tab-button'}
      onClick={() => setActiveTab('gifts')}
    >
      GIFTS
    </button>
  </nav>

  <div className="network">
    <span className="dot"></span>
    TON TESTNET
  </div>
</header>
{activeTab === 'home' && (
  <section className="dashboard">
    <div className="dashboard-heading">
      <span>BLUR DROP / OVERVIEW</span>
      <h2>MARKET DASHBOARD</h2>
      <p>TELEGRAM NFT MARKET DATA</p>
    </div>

    <div className="dashboard-grid">
      <div className="dashboard-card">
        <span>TOTAL GIFTS</span>
        <strong>{giftsLoading ? '...' : gifts.length}</strong>
        <small>PUBLIC COLLECTIONS</small>
      </div>
<div className="dashboard-card">
  <span>TOTAL MODELS</span>
  <strong>
    {giftsLoading
      ? '...'
      : gifts.reduce((total, gift) => total + gift.models_count, 0).toLocaleString('ru-RU')}
  </strong>
  <small>AVAILABLE GIFT MODELS</small>
</div>
      <div className="dashboard-card">
  <span>MARKETPLACES</span>
  <strong>
    {new Set(gifts.flatMap((gift) =>
      gift.offers.map((offer) => offer.market)
    )).size.toString().padStart(2, '0')}
  </strong>
  <small>ACTIVE DATA SOURCES</small>
</div>

      <div className="dashboard-card">
        <span>DATA STATUS</span>
        <strong className="status-online">
          {giftsLoading ? 'LOADING' : giftsError ? 'ERROR' : 'ONLINE'}
        </strong>
        <small>
          {lastUpdated ? `UPDATED AT ${lastUpdated}` : 'WAITING FOR DATA'}
        </small>
      </div>
    </div>

    <button
      className="dashboard-market-button"
      onClick={() => setActiveTab('gifts')}
    >
      EXPLORE GIFT MARKET ↗
    </button>
  </section>
)}
      {activeTab === 'home' && (
  <section className="hero">
    <div className="tag">DIGITAL COLLECTIBLES</div>
    <h1>YOUR NFT.<br /><span>YOUR WORLD.</span></h1>
    <p>
      Explore your digital collection.
      A new experience on TON.
    </p>
  </section>
)}
{activeTab === 'home' && (
  <>
      <WalletPanel />

      
<section className="collection">
  <div className="section-heading">
    <div>
      <div className="tag">BLUR DROP / CURATED MARKET</div>
      <h2>FEATURED ASSETS</h2>
    </div>
    <span className="count">
      {gifts.length.toString().padStart(2, '0')} ITEMS
    </span>
  </div>

  <section className="top-selling-section">
    <div className="section-heading">
      <div>
        <div className="tag">
          MARKET RANKING / {gifts.length} COLLECTIONS
        </div>
        <h2 className="top-selling-title">TOP SELLING GIFTS</h2>
      </div>
      <span className="count">TOP 3</span>
    </div>

    <div className="top-selling-grid">
      {topSellingGifts.map((gift, index) => (
        <button
          className={`top-selling-card top-selling-rank-${index + 1}`}
          key={gift.slug}
          onClick={() => {
            setActiveTab('gifts')
            setSelectedGift(gift)
          }}
        >
          {gift.image ? (
            <img src={gift.image} alt={gift.name} />
          ) : (
            <div className="top-selling-placeholder">BLUR DROP</div>
          )}

          <div className="top-selling-info">
            <span>TOP {index + 1}</span>
            <h3>{gift.name}</h3>
            <p>{gift.models_count.toLocaleString('ru-RU')} MODELS</p>
          </div>
        </button>
      ))}
    </div>

    <button
      className="view-all-gifts"
      onClick={() => setActiveTab('gifts')}
    >
      VIEW ALL GIFTS ↗
    </button>
  </section>

  <div className="section-heading featured-heading">
    <div>
      <div className="tag">LIVE TELEGRAM MARKET DATA</div>
      <h2>DIGITAL COLLECTIBLES</h2>
    </div>
    <span className="count">LIVE</span>
  </div>




<div
  className="featured-gifts-grid"
  key={featuredPage}
>
  {featuredPageModels.map(({ gift, model }, index) => (
    <button
      className="featured-gift-card"
      key={`${gift.slug}-${model.slug}`}
      onClick={() => {
        setActiveTab('gifts')
        setSelectedGift(gift)
      }}
    >
      <div className="featured-gift-art">
        <div className="featured-gift-number">
          MODEL / {String(index + 1).padStart(3, '0')}
        </div>

        <img src={model.image} alt={model.name} />

        <span className="featured-gift-edition">
          TELEGRAM COLLECTIBLE
        </span>
      </div>

      <div className="featured-gift-info">
        <div>
          <h3>{model.name}</h3>
          <span>{gift.name}</span>
        </div>

        <div className="featured-gift-price">
          <span>RARITY</span>
          <strong>
            {model.rarity_pct != null
              ? `${model.rarity_pct}%`
              : model.rarity_permille != null
                ? `${(model.rarity_permille / 10).toFixed(1)}%`
                : 'UNKNOWN'}
          </strong>
        </div>
      </div>

    


        <div className="featured-gift-footer">
          <span>{model.kind ?? 'COLLECTIBLE MODEL'}</span>
          <span>VIEW COLLECTION ↗</span>
        </div>
      </button>
    ))}
</div>


</section>

  </>
)}
      {selectedNFT && (
        <div className="modal-backdrop" onClick={() => setSelectedNFT(null)}>
          <div className="nft-modal" onClick={(event) => event.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => setSelectedNFT(null)}
            >
              ×
            </button>

            <div className={`art modal-art ${selectedNFT.color}`}>
              <span>BD / {selectedNFT.id}</span>
              <strong>
                {selectedNFT.id === '001' ? 'BLUR' : selectedNFT.id === '002' ? 'DROP' : 'VOID'}
              </strong>
              <span className="art-label">DIGITAL COLLECTIBLE</span>
            </div>

            <div className="tag">BLUR DROP ORIGINALS</div>
            <h2>{selectedNFT.name}</h2>
            <p>{selectedNFT.description}</p>

            
<div className="nft-details">
  <div>
    <span>ITEM ID</span>
    <b>#{selectedNFT.id}</b>
  </div>
  <div>
    <span>RARITY</span>
    <b>{selectedNFT.rarity}</b>
  </div>
  <div>
    <span>NETWORK</span>
    <b>TON TESTNET</b>
  </div>
</div>

<div className="attributes-section">
  <h3>ITEM ATTRIBUTES</h3>
  <div className="attributes-grid">
    {selectedNFT.attributes.map((attribute) => (
      <div className="attribute-card" key={attribute.trait}>
        <span>{attribute.trait}</span>
        <strong>{attribute.value}</strong>
      </div>
    ))}
  </div>
</div>


            <div className="demo-note">
              DEMO ITEM — NOT A REAL NFT
            </div>
          </div>
        </div>
      )}

      <footer>
        <span>BLUR DROP © 2026</span>
        <span>POWERED BY TON</span>
        <span>DEMO VERSION</span>
      </footer>
    </main>
  )
}

export default App
