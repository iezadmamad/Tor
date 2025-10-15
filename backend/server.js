require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const TronWeb = require('tronweb');
const { ethers } = require('ethers');
const { v4: uuidv4 } = require('uuid');
const axios = require('axios');

const isProduction = process.env.NODE_ENV === 'production';
const config = {
    tronReceiver: isProduction ? process.env.TRON_MAINNET_RECEIVER_ADDRESS : process.env.TRON_SHASTA_RECEIVER_ADDRESS,
    bscSenderKey: process.env.BSC_SENDER_PRIVATE_KEY,
    bscRpcUrl: process.env.BSC_RPC_URL,
    bscTokenAddress: process.env.BSC_TOKEN_ADDRESS,
    pricePerTokenUSD: parseFloat(process.env.PRICE_PER_TOKEN_USD),
    checkInterval: 20000 // Increased to 20 seconds to be safe with API rate limits
};

const bscProvider = new ethers.JsonRpcProvider(config.bscRpcUrl);
const bscWallet = new ethers.Wallet(config.bscSenderKey, bscProvider);
const bscTokenAbi = ["function transfer(address to, uint256 amount) public returns (bool)"];
const bscTokenContract = new ethers.Contract(config.bscTokenAddress, bscTokenAbi, bscWallet);
const tronWeb = new TronWeb({ fullHost: isProduction ? 'https://api.trongrid.io' : 'https://api.shasta.trongrid.io' });

const paymentIntents = new Map();
const processedTxIDs = new Set();
const app = express();

const whitelist = ['http://localhost:5173', process.env.FRONTEND_URL_PROD];
const corsOptions = {
    origin: function (origin, callback) {
        if (!origin || whitelist.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    }
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));

let cachedTrxPrice = { price: 0, timestamp: 0 };
const CACHE_DURATION = 5 * 60 * 1000;

async function getTrxPriceUSD() {
    const now = Date.now();
    if (now - cachedTrxPrice.timestamp < CACHE_DURATION && cachedTrxPrice.price > 0) {
        return cachedTrxPrice.price;
    }
    try {
        const response = await axios.get('https://api.coingecko.com/api/v3/simple/price?ids=tron&vs_currencies=usd');
        const price = response.data.tron.usd;
        if (price > 0) {
            cachedTrxPrice = { price, timestamp: now };
            return price;
        }
        throw new Error("Invalid price received");
    } catch (error) {
        console.error("Failed to fetch TRX price:", error.message);
        return cachedTrxPrice.price > 0 ? cachedTrxPrice.price : 0.12;
    }
}

app.post('/api/create-payment-intent', (req, res) => {
    const { bscAddress } = req.body;
    if (!ethers.isAddress(bscAddress)) {
        return res.status(400).json({ error: 'Invalid BSC address provided.' });
    }
    const paymentId = uuidv4();
    paymentIntents.set(paymentId, { bscAddress, status: 'pending' });
    res.json({ paymentId });
});

async function sendBSCToken(toAddress, tokenAmount) {
    try {
        if (!ethers.isAddress(toAddress)) throw new Error(`Invalid BSC address: ${toAddress}`);
        const amountInBaseUnit = ethers.parseUnits(tokenAmount.toFixed(18), 18);
        console.log(`Sending ${tokenAmount.toFixed(4)} GCT to ${toAddress}...`);
        const tx = await bscTokenContract.transfer(toAddress, amountInBaseUnit);
        await tx.wait();
        console.log(`✅ Successfully sent GCT! BSC TxHash: ${tx.hash}`);
        return tx.hash;
    } catch (error) {
        console.error(`❌ FAILED to send GCT tokens:`, error);
        return null;
    }
}

async function checkTronPayments() {
    try {
        const currentTrxPrice = await getTrxPriceUSD();
        if (currentTrxPrice <= 0) {
            console.warn("TRX price is not available, skipping payment check cycle.");
            return;
        }
        
        const tronApiUrl = isProduction ? 'https://api.trongrid.io' : 'https://api.shasta.trongrid.io';
        const trxUrl = `${tronApiUrl}/v1/accounts/${config.tronReceiver}/transactions?limit=30&only_to=true`;
        
        const response = await axios.get(trxUrl);
        const transactions = response.data.data;

        for (const tx of transactions) {
            if (tx.raw_data.contract[0].type === 'TransferContract' && !processedTxIDs.has(tx.txID)) {
                let memo = '';
                try {
                    if(tx.raw_data.memo) {
                        memo = Buffer.from(tx.raw_data.memo, 'hex').toString('utf8');
                    }
                } catch (e) { /* Ignore invalid memos */ }

                const paymentId = memo;
                
                if (paymentIntents.has(paymentId)) {
                    const intent = paymentIntents.get(paymentId);
                    if (intent.status === 'completed') {
                        processedTxIDs.add(tx.txID);
                        continue;
                    }
                    
                    const amountTrx = tx.raw_data.contract[0].parameter.value.amount / (10**6);
                    const paidUSD = amountTrx * currentTrxPrice;
                    const tokensToDistribute = paidUSD / config.pricePerTokenUSD;
                    const { bscAddress } = intent;

                    processedTxIDs.add(tx.txID);
                    intent.status = 'completed';
                    
                    console.log(`Matched paymentId ${paymentId}. Paid ${amountTrx} TRX (~$${paidUSD.toFixed(2)}). Sending ${tokensToDistribute.toFixed(2)} GCT to ${bscAddress}`);
                    await sendBSCToken(bscAddress, tokensToDistribute);
                } else {
                    processedTxIDs.add(tx.txID);
                }
            }
        }
    } catch (error) {
        if (error.response) {
            console.error("Error fetching transactions from TronGrid:", error.response.status, error.response.statusText);
        } else {
            console.error("Error in checkTronPayments:", error);
        }
    }
}

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'dist', 'index.html'));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
    setInterval(checkTronPayments, config.checkInterval);
    checkTronPayments();
});
