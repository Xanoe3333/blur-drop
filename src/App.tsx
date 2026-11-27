
import { useState } from 'react'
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
  },
  {
    id: '002',
    name: 'Digital Motion',
    collection: 'BLUR DROP ORIGINALS',
    rarity: 'RARE',
    color: 'art-two',
    description: 'A digital object inspired by movement and technology.',
  },
  {
    id: '003',
    name: 'Into The Void',
    collection: 'BLUR DROP ORIGINALS',
    rarity: 'EPIC',
    color: 'art-three',
    description: 'An exploration of digital space and the unknown.',
  },
]

function App() {
  const [selectedNFT, setSelectedNFT] = useState<(typeof nfts)[number] | null>(null)

  return (
    <main className="app">
      <header className="navbar">
        <div className="logo">BLUR<span>DROP</span></div>
        <div className="network">
          <span className="dot"></span>
          TON TESTNET
        </div>
      </header>

      <section className="hero">
        <div className="tag">DIGITAL COLLECTIBLES</div>
        <h1>YOUR NFT.<br /><span>YOUR WORLD.</span></h1>
        <p>
          Explore your digital collection.
          A new experience on TON.
        </p>
        <div className="connect">
          WALLET CONNECT
          <small>TON CONNECT — COMING SOON</small>
        </div>
      </section>

      <WalletPanel />

      <section className="collection">
        <div className="section-heading">
          <div>
            <div className="tag">YOUR COLLECTION</div>
            <h2>Digital assets</h2>
          </div>
          <span className="count">03 ITEMS</span>
        </div>

        <div className="cards">
          {nfts.map((nft) => (
            <button
              className="nft-card"
              key={nft.id}
              onClick={() => setSelectedNFT(nft)}
            >
              <div className={`art ${nft.color}`}>
                <span>BD / {nft.id}</span>
                <strong>{nft.id === '001' ? 'BLUR' : nft.id === '002' ? 'DROP' : 'VOID'}</strong>
                <span className="art-label">DIGITAL COLLECTIBLE</span>
              </div>
              <div className="card-info">
                <div>
                  <b>{nft.name}</b>
                  <small>{nft.collection}</small>
                </div>
                <span>#{nft.id}</span>
              </div>
              <div className="rarity">{nft.rarity}</div>
            </button>
          ))}
        </div>
      </section>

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
