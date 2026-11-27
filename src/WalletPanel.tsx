
function WalletPanel() {
  return (
    <section className="wallet-panel">
      <div>
        <span className="tag">TON NETWORK</span>
        <h2>Wallet overview</h2>
        <p>Connect your wallet to explore your collection.</p>
      </div>

      <div className="wallet-status">
        <span className="dot"></span>
        NOT CONNECTED
      </div>

      <div className="wallet-address">
        <span>WALLET ADDRESS</span>
        <strong>Not connected</strong>
      </div>
    </section>
  )
}

export default WalletPanel

