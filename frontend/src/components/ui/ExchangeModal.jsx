import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { appConfig } from '../../config';
import presaleAbi from '../../abis/Presale.json';
import erc20Abi from '../../abis/erc20.json';
import './exchange-modal.css';

const ExchangeModal = ({ onClose, provider, signer, userAddress }) => {
  const [payAmount, setPayAmount] = useState('');
  const [receiveAmount, setReceiveAmount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState('BNB');
  const [txState, setTxState] = useState('idle');
  const [error, setError] = useState('');
  const [txHash, setTxHash] = useState('');
  const [bnbPrice, setBnbPrice] = useState(0);
  const [bnbBalance, setBnbBalance] = useState('0');
  const [usdtBalance, setUsdtBalance] = useState('0');
  const [usdtDecimals, setUsdtDecimals] = useState(18);

  const contracts = appConfig.chains[appConfig.defaultChainId];
  const explorerUrl = appConfig.isTestnet() ? 'https://testnet.bscscan.com' : 'https://bscscan.com';

  useEffect(() => {
    fetch('https://api.coingecko.com/api/v3/simple/price?ids=binancecoin&vs_currencies=usd')
      .then(res => res.json())
      .then(data => setBnbPrice(data?.binancecoin?.usd || 0))
      .catch(err => console.error("Failed to fetch BNB price:", err));
  }, []);

  useEffect(() => {
    const getBalances = async () => {
      if (!provider || !userAddress || !contracts) return;
      try {
        const bnbBal = await provider.getBalance(userAddress);
        setBnbBalance(ethers.formatEther(bnbBal));

        const usdtContract = new ethers.Contract(contracts.usdtAddress, erc20Abi, provider);
        const [usdtBal, decimals] = await Promise.all([
          usdtContract.balanceOf(userAddress),
          usdtContract.decimals()
        ]);
        setUsdtDecimals(Number(decimals));
        setUsdtBalance(ethers.formatUnits(usdtBal, decimals));
      } catch (err) {
        console.error("Failed to fetch balances:", err);
      }
    };
    getBalances();
  }, [provider, userAddress, txState, contracts]);

  useEffect(() => {
    if (!payAmount || parseFloat(payAmount) <= 0) {
        setReceiveAmount('0');
        return;
    }
    const gctPrice = appConfig.token.priceUSD;
    let calculatedAmount = 0;
    if (paymentMethod === 'BNB' && bnbPrice > 0) {
        calculatedAmount = (parseFloat(payAmount) * bnbPrice) / gctPrice;
    } else if (paymentMethod === 'USDT') {
        calculatedAmount = parseFloat(payAmount) / gctPrice;
    }
    setReceiveAmount(calculatedAmount.toString());
  }, [payAmount, paymentMethod, bnbPrice]);

  const handleTransaction = async () => {
    if (!payAmount || !signer || !contracts) return;
    setError('');
    setTxState('sending');
    try {
      const presaleContract = new ethers.Contract(contracts.presaleAddress, presaleAbi, signer);
      let tx;
      if (paymentMethod === 'BNB') {
        const value = ethers.parseEther(payAmount);
        tx = await presaleContract.buyTokensWithBNB({ value });
      } else {
        const amountInWei = ethers.parseUnits(payAmount, usdtDecimals);
        const usdtContract = new ethers.Contract(contracts.usdtAddress, erc20Abi, signer);
        setTxState('approving');
        const allowance = await usdtContract.allowance(userAddress, contracts.presaleAddress);
        if (allowance < amountInWei) {
            const approveTx = await usdtContract.approve(contracts.presaleAddress, amountInWei);
            await approveTx.wait();
        }
        setTxState('sending');
        tx = await presaleContract.buyTokensWithUSDT(amountInWei);
      }
      setTxHash(tx.hash);
      await tx.wait();
      setTxState('success');
    } catch (e) {
      console.error(e);
      setError(e.reason || e.message || "Transaction failed.");
      setTxState('error');
    }
  };

  if (txState === 'success') {
    return (
      <div className="exchange-modal-overlay" onClick={onClose}>
        <div className="exchange-modal-content" onClick={e => e.stopPropagation()}>
          <div className="transaction-status success">
            <h3>Purchase Successful!</h3>
            <p>Your GCT tokens are on their way.</p>
            {txHash && <a href={`${explorerUrl}/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="tx-link">View Transaction</a>}
            <button onClick={onClose} className="final-action-button">Close</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="exchange-modal-overlay" onClick={onClose}>
      <div className="exchange-modal-content" onClick={e => e.stopPropagation()}>
        <div className="exchange-modal-header">
          <h2>Buy {appConfig.token.symbol} Token</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>
        <div className="exchange-body">
          <div className="wallet-info">
            <span onClick={() => setPaymentMethod('BNB')} className={paymentMethod === 'BNB' ? 'active' : ''}>Pay with BNB</span>
            <span onClick={() => setPaymentMethod('USDT')} className={paymentMethod === 'USDT' ? 'active' : ''}>Pay with USDT</span>
          </div>
          <div className="input-group">
            <label>You Pay ({paymentMethod}) - Balance: {parseFloat(paymentMethod === 'BNB' ? bnbBalance : usdtBalance).toFixed(4)}</label>
            <div className="input-wrapper">
              <input type="number" placeholder="0.0" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
              <img src={paymentMethod === 'BNB' ? "/bnb.png" : "/usdt.png"} alt={paymentMethod} />
            </div>
          </div>
          <div className="arrow-down">&darr;</div>
          <div className="input-group">
            <label>You Receive ({appConfig.token.symbol})</label>
            <div className="input-wrapper">
              <input type="text" placeholder="0.0" value={parseFloat(receiveAmount).toLocaleString(undefined, { maximumFractionDigits: 4 })} readOnly />
              <img src="/logo.png" alt={appConfig.token.symbol} />
            </div>
          </div>
          <button onClick={handleTransaction} className="buy-button" disabled={txState === 'sending' || txState === 'approving' || !payAmount || parseFloat(payAmount) <= 0}>
            {txState === 'approving' ? 'Approving...' : txState === 'sending' ? 'Processing...' : `Buy with ${paymentMethod}`}
          </button>
          {error && <p className="error-message">{error}</p>}
        </div>
      </div>
    </div>
  );
};

export default ExchangeModal;
