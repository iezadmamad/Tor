import { useState, useEffect, useRef } from 'react';
import { ethers } from 'ethers';
import { EthereumProvider } from '@walletconnect/ethereum-provider';
import { appConfig } from './config';
import UI from './components/ui/UI';
import WalletModal from './components/ui/WalletModal';
import ExchangeModal from './components/ui/ExchangeModal';
import DisclaimerModal from './components/ui/DisclaimerModal';
import TronPurchaseModal from './components/ui/TronPurchaseModal';
import useMobileDetect from './hooks/useMobileDetect';
import { Canvas } from '@react-three/fiber';
import { motion, useScroll, useTransform } from 'framer-motion';
// Import your Three.js components if they are in separate files

function AmbientParticles({ textureUrl, count, sizeFactor }) { /* Original Code */ }
function HeroLeaf() { /* Original Code */ }

// IMPORTANT: Replace with your own WalletConnect Project ID
const walletConnectProjectId = '5b204c3a9db3af7bad7069c2062db0da';
const targetChainConfig = appConfig.chains[appConfig.defaultChainId];

function App() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [address, setAddress] = useState(null);
  const [wcProvider, setWcProvider] = useState(null);
  const [isDisclaimerModalOpen, setDisclaimerModalOpen] = useState(false);
  const [isWalletModalOpen, setWalletModalOpen] = useState(false);
  const [isExchangeModalOpen, setExchangeModalOpen] = useState(false);
  const [isTronModalOpen, setTronModalOpen] = useState(false);
  const { isMobile, isInAppBrowser } = useMobileDetect();
  const tokenomicsSectionRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: tokenomicsSectionRef, offset: ["start end", "end start"] });
  const backgroundOpacity = useTransform(scrollYProgress, [0.1, 0.25, 0.75, 0.9], [0, 1, 1, 0]);

  const setWalletState = async (connection) => {
    const browserProvider = new ethers.BrowserProvider(connection, "any");
    const network = await browserProvider.getNetwork();
    if (Number(network.chainId) !== appConfig.defaultChainId) {
      try {
        await connection.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: targetChainConfig.chainId }] });
        const switchedProvider = new ethers.BrowserProvider(connection, "any");
        const userSigner = await switchedProvider.getSigner();
        const userAddress = await userSigner.getAddress();
        setProvider(switchedProvider);
        setSigner(userSigner);
        setAddress(userAddress);
      } catch (switchError) { console.error("Failed to switch network:", switchError); }
    } else {
      const userSigner = await browserProvider.getSigner();
      const userAddress = await userSigner.getAddress();
      setProvider(browserProvider);
      setSigner(userSigner);
      setAddress(userAddress);
    }
  };

  const connectWallet = async (connectorType) => {
    try {
      if (connectorType === 'injected') {
        if (window.ethereum && window.ethereum.isMetaMask) {
          await window.ethereum.request({ method: 'eth_requestAccounts' });
          await setWalletState(window.ethereum);
          setWalletModalOpen(false);
        } else if (isMobile && !isInAppBrowser()) {
          window.location.href = `https://metamask.app.link/dapp/${appConfig.siteUrl}`;
        } else {
          alert('MetaMask is not installed. Please install the browser extension.');
        }
        return;
      }

      if (connectorType === 'walletconnect') {
        const providerInstance = await EthereumProvider.init({
          projectId: walletConnectProjectId,
          chains: [appConfig.defaultChainId],
          showQrModal: true,
          metadata: { name: 'Green Candle Token', description: 'GCT DApp', url: `https://${appConfig.siteUrl}`, icons: [`https://${appConfig.siteUrl}/logo.png`] }
        });
        setWcProvider(providerInstance);
        await providerInstance.connect();
        await setWalletState(providerInstance);
        setWalletModalOpen(false);
        return;
      }

      if (connectorType === 'tron') {
        setWalletModalOpen(false);
        setTronModalOpen(true);
        return;
      }
    } catch (error) {
      console.error("Failed to connect wallet:", error);
    }
  };

  const disconnectWallet = async () => {
    if (wcProvider && wcProvider.connected) {
      try {
        await wcProvider.disconnect();
      } catch (error) {
        console.error("Failed to disconnect WalletConnect session:", error);
      }
    }
    setProvider(null);
    setSigner(null);
    setAddress(null);
    setWcProvider(null);
    Object.keys(localStorage).forEach(key => {
        if (key.startsWith('wc@2')) {
            localStorage.removeItem(key);
        }
    });
  };

  const startPurchaseFlow = () => { if (address) setExchangeModalOpen(true); else setDisclaimerModalOpen(true); };
  const handleDisclaimerAgree = () => { setDisclaimerModalOpen(false); setWalletModalOpen(true); };
  const closeWalletModal = () => setWalletModalOpen(false);
  const closeExchangeModal = () => setExchangeModalOpen(false);
  const closeDisclaimerModal = () => setDisclaimerModalOpen(false);
  const closeTronModal = () => setTronModalOpen(false);

  useEffect(() => {
    const initializeProviders = async () => {
      try {
        const wc = await EthereumProvider.init({ projectId: walletConnectProjectId, chains: [appConfig.defaultChainId], showQrModal: false });
        setWcProvider(wc);
        if (wc.accounts.length > 0 && wc.session) await setWalletState(wc);

        if (window.ethereum) {
          setTimeout(async () => {
            try {
              const browserProvider = new ethers.BrowserProvider(window.ethereum, 'any');
              const accounts = await browserProvider.listAccounts();
              if (accounts.length > 0 && accounts[0]) await setWalletState(window.ethereum);
            } catch (e) { console.warn("Could not auto-connect to injected provider."); }
          }, 500);
          const handleAccountsChanged = (accounts) => { if (accounts.length === 0) disconnectWallet(); else window.location.reload(); };
          window.ethereum.on('accountsChanged', handleAccountsChanged);
          window.ethereum.on('chainChanged', () => window.location.reload());
        }
      } catch (e) { console.error("Could not initialize providers:", e); }
    };
    initializeProviders();
  }, []);

  useEffect(() => {
    if (wcProvider) {
      const handleAccountsChanged = (accounts) => { if (accounts.length === 0) disconnectWallet(); else window.location.reload(); };
      wcProvider.on("accountsChanged", handleAccountsChanged);
      wcProvider.on("chainChanged", () => window.location.reload());
      wcProvider.on("disconnect", () => disconnectWallet());
    }
  }, [wcProvider]);

  return (
    <>
      <div className="background-container"><div className="background-overlay" /></div>
      <motion.div className="tokenomics-background" style={{ backgroundImage: `url(/gangal3.png)`, opacity: backgroundOpacity }} />
      <div className="canvas-container">
        <Canvas camera={{ position: [0, 0, 30], fov: 75 }}>
          <ambientLight intensity={0.8} />
          <AmbientParticles textureUrl="/leaf.png" count={25} sizeFactor={0.8} />
          <AmbientParticles textureUrl="/leaf2.png" count={10} sizeFactor={1.2} />
          <HeroLeaf />
        </Canvas>
      </div>
      <UI onBuyClick={startPurchaseFlow} address={address} onDisconnect={disconnectWallet} tokenomicsSectionRef={tokenomicsSectionRef} />
      {isDisclaimerModalOpen && <DisclaimerModal onClose={closeDisclaimerModal} onAgree={handleDisclaimerAgree} />}
      {isWalletModalOpen && <WalletModal onClose={closeWalletModal} onConnect={connectWallet} />}
      {isTronModalOpen && <TronPurchaseModal onClose={closeTronModal} />}
      {address && isExchangeModalOpen && <ExchangeModal onClose={closeExchangeModal} provider={provider} signer={signer} userAddress={address} />}
    </>
  );
}

export default App;
