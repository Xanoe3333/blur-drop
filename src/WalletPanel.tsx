
import { useEffect } from 'react'
import {
  TonConnectButton,
  useTonAddress,
  useTonWallet,
  useIsConnectionRestored,
  useTonConnectUI,
} from '@tonconnect/ui-react'

function WalletPanel() {const [tonConnectUI] = useTonConnectUI()

useEffect(() => {
  tonConnectUI.setConnectionNetwork('-3')
}, [tonConnectUI])
  const address = useTonAddress()
  const wallet = useTonWallet()
  const restored = useIsConnectionRestored()

  return (
    <section className="wallet-panel">
      <div>
        <span className="tag">TON NETWORK</span>
        <h2>Wallet overview</h2>
        <p>
          {!restored
            ? 'Restoring connection...'
            : wallet
              ? 'Your wallet is connected.'
              : 'Connect your wallet to explore your collection.'}
        </p>
      </div>

      <div className="wallet-status">
        <span className="dot"></span>
        {!restored ? 'LOADING' : wallet ? 'CONNECTED' : 'NOT CONNECTED'}
      </div>

      <div className="wallet-address">
        <span>WALLET ADDRESS</span>
        <strong>{address || 'Not connected'}</strong>
      </div>

      <div style={{ minHeight: '48px', display: 'flex' }}>
  <TonConnectButton />
</div>
    </section>
  )
}

export default WalletPanel
