import { useState } from 'react';
import Header from './Header';
import Roadmap from './Roadmap';
import Tokenomics from './Tokenomics';
import CountUp from './CountUp';
import TypingText from './TypingText';
import AnimatedCard from './AnimatedCard';
import './ui-components.css';
import { appConfig } from '../../config';
import { FaTelegram, FaTwitter, FaInstagram } from 'react-icons/fa';

const UI = ({ onBuyClick, address, onDisconnect, tokenomicsSectionRef }) => {
  const aboutText = "Since 2018, Green Candle Group has been tackling global energy inefficiency and water scarcity with blockchain-enabled micro-investments.";
  const [copyButtonText, setCopyButtonText] = useState("Copy");

  const handleCopy = () => {
    navigator.clipboard.writeText(appConfig.chains[appConfig.defaultChainId].gctAddress).then(() => {
      setCopyButtonText("Copied!");
      setTimeout(() => setCopyButtonText("Copy"), 2000);
    });
  };

  return (
    <div className="ui-layer">
      <Header onBuyClick={onBuyClick} address={address} onDisconnect={onDisconnect} />
      <main>
        <section id="home" className="full-height">
          <div className="content-wrapper">
            <h1 className="hero-title shiny-text">{appConfig.token.name}</h1>
            <p className="hero-subtitle">
              <span className="accent-green">Revolutionizing Energy & Water:</span> Co-own solar farms, smart grids, and AI-powered water solutions.
            </p>
            <div className="contract-wrapper">
              <p className="contract-label">TOKEN Contract Address (BSC)</p>
              <div className="contract-address-container">
                <span className="contract-address-text">{appConfig.chains[appConfig.defaultChainId].gctAddress}</span>
                <button onClick={handleCopy} className="copy-button">{copyButtonText}</button>
              </div>
            </div>
            <div className="deer-logo-container">
              <img src="/logo3.png" alt="Project Mascot Deer" className="deer-logo" />
            </div>
          </div>
        </section>

        <section id="about" className="full-height">
          <div className="content-wrapper">
            <h2 className="section-title shiny-text">The Vision of GCT</h2>
            <TypingText text={aboutText} />
            <div className="price-buy-box">
              <div className="price-display">1 {appConfig.token.symbol} = ${appConfig.token.priceUSD}</div>
              <button onClick={onBuyClick} className="buy-now-button hero-cta">Buy Now</button>
            </div>
            <div className="features-grid">
              <div className="feature-card"><h3><span className="accent-green">Micro-</span>Investment</h3><p>Invest from $0.50 to co-own clean energy and water infrastructure.</p></div>
              <div className="feature-card"><h3><span className="accent-green">AI & IoT</span> Innovation</h3><p>Predict demand, optimize grids, and reduce desalination costs.</p></div>
              <div className="feature-card"><h3><span className="accent-green">Decentralized</span> Governance</h3><p>KYC/AML-compliant with a community-driven DAO.</p></div>
            </div>
          </div>
        </section>

        <section id="stats" className="full-height">
          <div className="stats-container content-wrapper">
            <div className="stat-item"><span className="stat-number"><CountUp to={1000000000} suffix="B" /></span><span className="stat-label">People Facing Water Stress</span></div>
            <div className="stat-item"><span className="stat-number"><CountUp to={60} suffix="%" /></span><span className="stat-label">Global Solar Potential in MENA</span></div>
            <div className="stat-item"><span className="stat-number"><CountUp to={70} suffix="%" /></span><span className="stat-label">Freshwater Wasted in Agriculture</span></div>
          </div>
        </section>

        <section id="presale" className="full-height">
          <div className="content-wrapper">
            <h2 className="section-title shiny-text">The GCT Presale</h2>
            <p className="section-subtitle">Join the <span className="accent-green">clean energy revolution</span>. Our tiered pre-sale and anti-whale policy ensure fair access and steady growth.</p>
            <button onClick={onBuyClick} className="hero-cta" style={{ width: '100%', maxWidth: '500px' }}>Buy GCT Now</button>
          </div>
        </section>

        <section id="roadmap" className="full-height">
          <div className="content-wrapper"><h2 className="section-title shiny-text">Roadmap</h2><Roadmap /></div>
        </section>

        <section id="tokenomics" ref={tokenomicsSectionRef} className="full-height">
          <div className="content-wrapper"><h2 className="section-title shiny-green-text">Tokenomics</h2><Tokenomics /></div>
        </section>

        <section id="animated-logo"><AnimatedCard imageUrl="/logo2.png" /></section>

        <footer className="footer">
          <p>© 2025 Green Candle. All Rights Reserved.</p>
          <div className="social-icons">
            <a href={appConfig.socials.telegram} target="_blank" rel="noopener noreferrer" aria-label="Telegram"><FaTelegram /></a>
            <a href={appConfig.socials.twitter} target="_blank" rel="noopener noreferrer" aria-label="Twitter"><FaTwitter /></a>
            <a href={appConfig.socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><FaInstagram /></a>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default UI;
