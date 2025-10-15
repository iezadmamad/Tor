const GCT_PRICE_USD = 0.025;

const BACKEND_API_URL = import.meta.env.PROD ? '/api' : 'http://localhost:3001/api';

export const appConfig = {
  // IMPORTANT: Replace with your actual Render domain (without https://)
  siteUrl: 'green-candle-app.onrender.com',
  token: {
    name: "Green Candle Token",
    symbol: "GCT",
    priceUSD: GCT_PRICE_USD,
  },
  socials: {
    twitter: "https://x.com/gcttoken",
    instagram: "https://instagram.com/greencandletoken",
    telegram: "https://t.me/tokengct",
  },
  backendApiUrl: BACKEND_API_URL,
  defaultChainId: 97, // 56 for Mainnet, 97 for Testnet
  chains: {
    [56]: { // BSC Mainnet
      gctAddress: '0xFf9ccA546bcd8ac66017AA77f3DFA726271BA019',
      presaleAddress: '0x62418291C377C57DD4e462F58398cb1C6257EB9C',
      usdtAddress: '0x55d398326f99059fF775485246999027B3197955',
    },
    [97]: { // BSC Testnet
      gctAddress: '0xFf9ccA546bcd8ac66017AA77f3DFA726271BA019',
      presaleAddress: '0x62418291C377C57DD4e462F58398cb1C6257EB9C',
      usdtAddress: '0x337610d27c682E347C9cD60BD4b3b107C9d34dDd',
    },
  },
  tron: {
    mainnet: {
      networkName: 'Tron Mainnet',
      // IMPORTANT: Replace with your TRON mainnet receiver address
      receiverAddress: 'TAaQ1nyjLv5v36nDQieapARnkWw2f2xhfD',
      usdtAddress: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t',
    },
    shasta: {
      networkName: 'Shasta Testnet',
      // IMPORTANT: Replace with your TRON shasta receiver address
      receiverAddress: 'TAaQ1nyjLv5v36nDQieapARnkWw2f2xhfD',
      usdtAddress: 'TG3XXyExBkPp9nzdajDZsozgjLj6t',
    }
  },
  isTestnet: function() {
    return this.defaultChainId === 97;
  },
  getCurrentTronConfig: function() {
    return this.isTestnet() ? this.tron.shasta : this.tron.mainnet;
  }
};
