import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import axios from 'axios';
import { appConfig } from '../../config';
import useMobileDetect from '../../hooks/useMobileDetect';
import './exchange-modal.css'; // Reusing the same style

const TronPurchaseModal = ({ onClose }) => {
  const [stage, setStage] = useState('INPUT_BSC');
  const [bscAddress, setBscAddress] = useState('');
  const [tronAddress, setTronAddress] = useState('');
  const [paymentId, setPaymentId] = useState('');
  const [receiveAmount, setReceiveAmount] = useState('');
  const [payAmount, setPayAmount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState('TRX');
  const [errorMessage, setErrorMessage] = useState('');
  const [txHash, setTxHash] = useState('');
  const [trxPrice, setTrxPrice] = useState(0);
  const { isMobile } = useMobileDetect();
  const tronConfig = appConfig.getCurrentTronConfig();

  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const response = await axios.get('https://api.coingecko.com/api/v3/simple/price?ids=tron&vs_currencies=usd');
        if (response.data.tron.usd > 0) {
            setTrxPrice(response.data.tron.usd);
        }
      } catch (error) { console.error("Could not fetch TRX price", error); }
    };
    fetchPrice();
  }, []);

  useEffect(() => {
    if (!receiveAmount || parseFloat(receiveAmount) <= 0 || trxPrice <= 0) {
      setPayAmount('0');
      return;
    }
    const totalUSD = parseFloat(receiveAmount) * appConfig.token.priceUSD;
    const calculatedPayAmount = (paymentMethod === 'TRX') ? (totalUSD / trxPrice) : totalUSD;
    setPayAmount(calculatedPayAmount.toFixed(6));
  }, [receiveAmount, paymentMethod, trxPrice]);

  const handleBscAddressSubmit = async (e) => {
    e.preventDefault();
    if (!ethers.isAddress(bscAddress)) {
        setErrorMessage('Invalid BSC address. Please check and try again.');
        return;
    }
    setErrorMessage('');
    setStage('PROCESSING');
    try {
      const response = await axios.post(`${appConfig.backendApiUrl}/create-payment-intent`, { bscAddress });
      if (response.data.paymentId) {
        setPaymentId(response.data.paymentId);
        await connectTronWallet();
      } else {
        throw new Error(response.data.error || 'Failed to create payment intent.');
      }
    } catch (error) {
      const message = error.response ? error.response.data.error : error.message;
      setErrorMessage(message);
      setStage('ERROR');
    }
  };

  const connectTronWallet = async () => {
    if (window.tronWeb && window.tronWeb.ready) {
        setTronAddress(window.tronWeb.defaultAddress.base58);
        setStage('PAYMENT');
        return;
    }
    if (isMobile) {
        setErrorMessage('Please open this site in your Tron wallet\'s DApp browser (e.g., TronLink or Trust Wallet).');
        setStage('ERROR');
    } else {
        setErrorMessage('TronLink not found or not ready. Please install the TronLink extension and unlock your wallet.');
        setStage('ERROR');
    }
  };

  const handlePayment = async () => {
    if (!payAmount || parseFloat(payAmount) <= 0) return;
    setStage('PROCESSING');
    setErrorMessage('');
    try {
      const to = tronConfig.receiverAddress;
      let transaction;
      if (paymentMethod === 'TRX') {
        const amountSun = window.tronWeb.toSun(payAmount);
        transaction = await window.tronWeb.transactionBuilder.sendTrx(to, amountSun, tronAddress);
      } else {
        const usdtContract = await window.tronWeb.contract().at(tronConfig.usdtAddress);
        const amountSmallestUnit = parseInt(parseFloat(payAmount) * (10 ** 6));
        transaction = await usdtContract.transfer(to, amountSmallestUnit).send({ from: tronAddress });
      }
      const updatedTx = await window.tronWeb.transactionBuilder.addUpdateData(transaction, paymentId, 'utf8');
      const signedTx = await window.tronWeb.trx.sign(updatedTx);
      const receipt = await window.tronWeb.trx.sendRawTransaction(signedTx);
      if (receipt.result) {
        setTxHash(receipt.txid);
        setStage('SUCCESS');
      } else {
        throw new Error('Transaction failed on the Tron network.');
      }
    } catch (error) {
      setErrorMessage(error.toString());
      setStage('ERROR');
    }
  };

  const renderContent = () => {
    switch (stage) {
      case 'INPUT_BSC': return (
        <form onSubmit={handleBscAddressSubmit} className="exchange-body">
          <h3>Step 1: Provide Your BSC Wallet</h3>
          <p className="modal-description" style={{color: 'var(--text-muted)', textAlign: 'center', marginBottom: '1.5rem', fontSize: '0.9rem'}}>Enter the BSC (BEP20) address to receive your GCT tokens.</p>
          <div className="input-group"><div className="input-wrapper"><input type="text" placeholder="0x..." value={bscAddress} onChange={(e) => setBscAddress(e.target.value)} required /></div></div>
          {errorMessage && <p className="error-message">{errorMessage}</p>}
          <button type="submit" className="buy-button">Next: Connect TRON Wallet</button>
        </form>);
      case 'PAYMENT': return (
        <div className="exchange-body">
            <div className="wallet-info">
                <span onClick={() => setPaymentMethod('TRX')} className={paymentMethod === 'TRX' ? 'active' : ''}>Pay with TRX</span>
                <span onClick={() => setPaymentMethod('USDT')} className={paymentMethod === 'USDT' ? 'active' : ''}>Pay with USDT</span>
            </div>
            <div className="input-group">
                <label>You Receive (GCT)</label>
                <div className="input-wrapper">
                    <input type="number" placeholder="0.0" value={receiveAmount} onChange={(e) => setReceiveAmount(e.target.value)} />
                    <img src="/logo.png" alt={appConfig.token.symbol} />
                </div>
            </div>
            <div className="arrow-down">&darr;</div>
            <div className="input-group">
                <label>You Pay (approx. {paymentMethod})</label>
                <div className="input-wrapper">
                    <input type="text" value={payAmount} readOnly />
                    <img src={paymentMethod === 'TRX' ? '/tronlink.png' : '/usdt.png'} alt={paymentMethod} />
                </div>
            </div>
            <button onClick={handlePayment} className="buy-button" disabled={!payAmount || parseFloat(payAmount) <= 0}>Pay Now</button>
        </div>);
      case 'PROCESSING': return <div className="transaction-status"><h3>Processing...</h3><p>Please wait, this may take a moment.</p></div>;
      case 'SUCCESS': return <div className="transaction-status success"><h3>Payment Sent!</h3><p>Your GCT tokens will be sent to your BSC wallet shortly.</p><a href={`https://tronscan.org/#/transaction/${txHash}`} target="_blank" rel="noopener noreferrer" className="tx-link">View TRON Transaction</a><button onClick={onClose} className="final-action-button">Close</button></div>;
      case 'ERROR': return <div className="transaction-status error"><h3>Error</h3><p style={{maxWidth: '100%', wordBreak: 'break-word'}}>{errorMessage}</p><button onClick={() => setStage('INPUT_BSC')} className="final-action-button">Try Again</button></div>;
      default: return null;
    }
  };

  return (
    <div className="exchange-modal-overlay" onClick={onClose}>
      <div className="exchange-modal-content" onClick={(e) => e.stopPropagation()}><div className="exchange-modal-header"><h2>Buy GCT with TRON</h2><button className="close-button" onClick={onClose}>&times;</button></div>{renderContent()}</div>
    </div>
  );
};

export default TronPurchaseModal;
