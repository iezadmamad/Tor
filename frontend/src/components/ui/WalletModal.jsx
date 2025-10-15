import React from 'react';
import './wallet-modal.css';
import { appConfig } from '../../config';
import metamaskLogo from '../../assets/images/metamask.png';
import walletconnectLogo from '../../assets/images/walletconnect.png';
import tronlinkLogo from '../../assets/images/tronlink.png';
import pancakeswapLogo from '../../assets/images/pancakeswap.png';

const WalletModal = ({ onClose, onConnect }) => {
  const gctAddress = appConfig.chains[appConfig.defaultChainId].gctAddress;
  const pancakeSwapLink = `https://pancakeswap.finance/swap?outputCurrency=${gctAddress}`;

  return (
    <div className="wallet-modal-overlay" onClick={onClose}>
      <div className="wallet-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="wallet-modal-header">
          <h2>Connect Wallet</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>
        <div className="wallet-options">
            <h3 className="wallet-category">BSC Network (Web3)</h3>
            <button className="wallet-option" onClick={() => onConnect('injected')}>
              <img src={metamaskLogo} alt="MetaMask" />
              <span>MetaMask</span>
            </button>
            <button className="wallet-option" onClick={() => onConnect('walletconnect')}>
              <img src={walletconnectLogo} alt="WalletConnect" />
              <div>
                <span>WalletConnect</span>
                <span className="wallet-option-description">(Trust Wallet, etc.)</span>
              </div>
            </button>

            <h3 className="wallet-category">TRON Network</h3>
            <button className="wallet-option" onClick={() => onConnect('tron')}>
              <img src={tronlinkLogo} alt="TronLink" />
              <div>
                <span>TronLink / Trust Wallet</span>
                <span className="wallet-option-description">Buy with TRX or USDT</span>
              </div>
            </button>

            <h3 className="wallet-category">DEX</h3>
            <a href={pancakeSwapLink} target="_blank" rel="noopener noreferrer" className="wallet-option">
              <img src={pancakeswapLogo} alt="PancakeSwap" />
              <span>Buy on PancakeSwap</span>
              <span className="coming-soon-badge shiny-text">Coming Soon</span>
            </a>
          </div>
      </div>
    </div>
  );
};

export default WalletModal;
