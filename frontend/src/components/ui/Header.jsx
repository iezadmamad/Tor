import './ui-components.css';

const Header = ({ onBuyClick, address, onDisconnect }) => {
  const navItems = [
    { href: "#about", text: "About" },
    { href: "#presale", text: "Presale" },
    { href: "#roadmap", text: "Roadmap" },
    { href: "#tokenomics", text: "Tokenomics" },
  ];

  const NavLinks = () => (
    <>
      {navItems.map((item, index) => (
        <a key={index} href={item.href}>{item.text}</a>
      ))}
    </>
  );

  return (
    <header className="header-container">
      <div className="header-top">
        <a href="#home" className="logo-container">
          <img src="/logo.png" alt="Green Candle Logo" className="logo-img" />
          <span className="logo-text">Green Candle</span>
        </a>
        <div className="header-actions">
          {address ? (
            <>
              <button onClick={onBuyClick} className="header-button-base header-cta-button">
                Buy Now
              </button>
              <button onClick={onDisconnect} className="header-button-base disconnect-button">
                Disconnect
              </button>
            </>
          ) : (
            <button onClick={onBuyClick} className="header-button-base header-cta-button">
              Connect Wallet
            </button>
          )}
        </div>
      </div>

      <div className="header-bottom">
        <div className="nav-scroller">
          <div className="scroller-inner">
            <NavLinks />
            <NavLinks />
            <NavLinks />
            <NavLinks />
          </div>
        </div>
        <a href="/whitepaper.pdf" target="_blank" rel="noopener noreferrer" className="header-button-base header-whitepaper-button shiny-text">
          Whitepaper
        </a>
      </div>
    </header>
  );
};

export default Header;
