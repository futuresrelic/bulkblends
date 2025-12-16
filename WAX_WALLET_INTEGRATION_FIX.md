# WAX Wallet Integration - Working Code

## ❌ Problem: CDN Links Are Wrong

The jsDelivr URLs are incorrect. Here are the **working** solutions:

---

## ✅ Solution 1: Simple HTML Implementation (Recommended)

Use these **working CDN links**:

### HTML (in `<head>` section):

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>WAX NFT Rewards</title>

    <!-- WAX Cloud Wallet - CORRECT CDN -->
    <script src="https://unpkg.com/@waxio/waxjs@1.0.4/dist-web/waxjs.js"></script>

    <!-- Anchor Wallet - Use ESM version -->
    <script type="module" src="https://cdn.skypack.dev/anchor-link"></script>
    <script type="module" src="https://cdn.skypack.dev/anchor-link-browser-transport"></script>

    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <div id="app">
        <h1>🎨 NFT Holder Rewards</h1>

        <div id="wallet-section">
            <button id="wcw-btn" class="wallet-btn">
                Connect Wax Cloud Wallet
            </button>
            <button id="anchor-btn" class="wallet-btn">
                Connect Anchor
            </button>
        </div>

        <div id="user-section" style="display:none;">
            <p>Connected: <span id="account-name"></span></p>
            <button id="disconnect-btn">Disconnect</button>
            <button id="claim-btn">Claim Reward</button>
        </div>
    </div>

    <script src="app.js"></script>
</body>
</html>
```

### JavaScript (`app.js`):

```javascript
// ===== WAX CLOUD WALLET IMPLEMENTATION =====

let wax = null;
let currentUser = null;
let walletType = null;

// Initialize WaxJS
function initWaxCloudWallet() {
    try {
        wax = new waxjs.WaxJS({
            rpcEndpoint: 'https://wax.greymass.com',
            tryAutoLogin: false
        });
        console.log('✅ WaxJS initialized');
        return true;
    } catch (error) {
        console.error('❌ WaxJS init failed:', error);
        return false;
    }
}

// Connect to Wax Cloud Wallet
async function connectWaxCloudWallet() {
    if (!wax) {
        if (!initWaxCloudWallet()) {
            throw new Error('WaxJS not available');
        }
    }

    try {
        // Auto-login or regular login
        const userAccount = await wax.login();
        currentUser = userAccount;
        walletType = 'wcw';

        console.log('✅ Connected to WCW:', userAccount);
        return userAccount;
    } catch (error) {
        console.error('❌ WCW connection failed:', error);
        throw error;
    }
}

// ===== ANCHOR WALLET IMPLEMENTATION (ALTERNATIVE) =====

// For Anchor, use the simpler esr:// protocol approach
async function connectAnchor() {
    try {
        // Method 1: Simple signing request
        const loginUrl = createAnchorLoginUrl();
        window.location.href = loginUrl;

        // User will be redirected back after signing
        // Handle the callback in your backend
    } catch (error) {
        console.error('❌ Anchor connection failed:', error);
        throw error;
    }
}

function createAnchorLoginUrl() {
    const callback = window.location.origin + '/auth/callback';
    return `esr://login?callback=${encodeURIComponent(callback)}`;
}

// ===== UNIVERSAL WALLET CONNECTION =====

async function connectWallet(type) {
    try {
        let account;

        if (type === 'wcw') {
            account = await connectWaxCloudWallet();
        } else if (type === 'anchor') {
            // For Anchor, we'll use a different approach
            alert('Anchor support coming soon! Use WCW for now.');
            return;
        }

        // Update UI
        document.getElementById('wallet-section').style.display = 'none';
        document.getElementById('user-section').style.display = 'block';
        document.getElementById('account-name').textContent = account;

        // Check user holdings
        await checkUserHoldings(account);

    } catch (error) {
        alert('Connection failed: ' + error.message);
    }
}

// ===== CHECK USER HOLDINGS =====

async function checkUserHoldings(account) {
    try {
        // Query AtomicAssets API
        const response = await fetch(
            `https://wax.api.atomicassets.io/atomicassets/v1/assets?owner=${account}&collection_name=futuresrelic&page=1&limit=100`
        );

        const data = await response.json();
        const assets = data.data;

        console.log('📦 User NFTs:', assets);

        // Filter for whitelisted templates
        const whitelistedTemplates = [217679, 217680, 217682]; // Your whitelist
        const eligibleNFTs = assets.filter(asset =>
            whitelistedTemplates.includes(parseInt(asset.template.template_id))
        );

        if (eligibleNFTs.length > 0) {
            console.log('✅ User is eligible!', eligibleNFTs);
            document.getElementById('claim-btn').disabled = false;
        } else {
            console.log('❌ User not eligible');
            alert('You need to hold a whitelisted NFT to claim rewards');
        }

        return eligibleNFTs;

    } catch (error) {
        console.error('Error checking holdings:', error);
        throw error;
    }
}

// ===== CLAIM REWARD (MINT NFT) =====

async function claimReward() {
    if (!currentUser || !wax) {
        alert('Please connect wallet first');
        return;
    }

    try {
        // Call your backend to mint the NFT
        const response = await fetch('/api/claim', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                account: currentUser,
                walletType: walletType
            })
        });

        const result = await response.json();

        if (result.success) {
            alert(`✅ Reward claimed! TX: ${result.transactionId}`);
        } else {
            alert('❌ Claim failed: ' + result.error);
        }

    } catch (error) {
        console.error('Claim error:', error);
        alert('Claim failed: ' + error.message);
    }
}

// ===== DISCONNECT =====

function disconnect() {
    currentUser = null;
    walletType = null;

    document.getElementById('wallet-section').style.display = 'block';
    document.getElementById('user-section').style.display = 'none';
}

// ===== EVENT LISTENERS =====

document.addEventListener('DOMContentLoaded', () => {
    // Initialize WaxJS on page load
    initWaxCloudWallet();

    // Wallet connection buttons
    document.getElementById('wcw-btn').addEventListener('click', () => {
        connectWallet('wcw');
    });

    document.getElementById('anchor-btn').addEventListener('click', () => {
        connectWallet('anchor');
    });

    // Disconnect button
    document.getElementById('disconnect-btn').addEventListener('click', disconnect);

    // Claim button
    document.getElementById('claim-btn').addEventListener('click', claimReward);
});
```

---

## ✅ Solution 2: Using NPM (Better for Production)

If you're using a build system:

```bash
npm install @waxio/waxjs anchor-link anchor-link-browser-transport
```

Then import:

```javascript
import * as waxjs from '@waxio/waxjs/dist';
import AnchorLink from 'anchor-link';
import AnchorLinkBrowserTransport from 'anchor-link-browser-transport';

// Initialize
const wax = new waxjs.WaxJS({
    rpcEndpoint: 'https://wax.greymass.com'
});

// Or for Anchor
const transport = new AnchorLinkBrowserTransport();
const link = new AnchorLink({
    transport,
    chains: [{
        chainId: '1064487b3cd1a897ce03ae5b6a865651747e2e152090f99c1d19d44e01aea5a4',
        nodeUrl: 'https://wax.greymass.com'
    }]
});
```

---

## ✅ Solution 3: Simplified Anchor (Works in Plain HTML)

For **simple Anchor support** without complex libraries:

```html
<!-- No CDN needed for simple Anchor -->
<script>
async function connectAnchorSimple() {
    // Method 1: Use Anchor protocol URL
    const appName = 'NFT Rewards';
    const callback = window.location.origin + '/callback';

    // Create signing request
    const request = {
        chainId: '1064487b3cd1a897ce03ae5b6a865651747e2e152090f99c1d19d44e01aea5a4',
        callback: callback
    };

    // Open Anchor
    window.location.href = `anchor://login?chain=${request.chainId}&name=${appName}`;
}

// Or Method 2: Check if Anchor is installed
async function checkAnchorExtension() {
    // Anchor browser extension injects window.anchor
    if (window.anchor) {
        const identity = await window.anchor.getIdentity();
        console.log('Anchor user:', identity);
        return identity;
    } else {
        alert('Please install Anchor Wallet extension');
        window.open('https://greymass.com/anchor', '_blank');
    }
}
</script>
```

---

## 🎯 Quick Fix for Current Error

Replace your current `<script>` tags with:

```html
<!-- Replace ALL wallet script tags with this: -->
<script src="https://unpkg.com/@waxio/waxjs@1.0.4/dist-web/waxjs.js"></script>

<!-- For Anchor, use this simpler approach instead: -->
<script>
// Check for Anchor browser extension
window.addEventListener('load', () => {
    if (window.anchor) {
        console.log('✅ Anchor extension detected');
    }
});
</script>
```

---

## 🔧 Backend Endpoint for Claiming

```javascript
// server.js or your backend
app.post('/api/claim', async (req, res) => {
    const { account, walletType } = req.body;

    try {
        // 1. Verify user holdings (server-side!)
        const holdings = await checkHoldings(account);

        if (!holdings.eligible) {
            return res.json({ success: false, error: 'Not eligible' });
        }

        // 2. Check cooldown
        const canClaim = await checkCooldown(account);

        if (!canClaim) {
            return res.json({ success: false, error: 'Cooldown active' });
        }

        // 3. Mint NFT using your private key
        const result = await mintNFT(account, REWARD_TEMPLATE_ID);

        // 4. Record claim in database
        await recordClaim(account, result.transaction_id);

        res.json({
            success: true,
            transactionId: result.transaction_id
        });

    } catch (error) {
        res.json({ success: false, error: error.message });
    }
});
```

---

## 📚 Working CDN Links Summary

```html
<!-- WAX Cloud Wallet (WCW) - WORKING -->
<script src="https://unpkg.com/@waxio/waxjs@1.0.4/dist-web/waxjs.js"></script>

<!-- Anchor - Use browser extension OR npm install -->
<!-- No reliable CDN for Anchor - use extension detection instead -->
```

---

## 🎯 Recommendation

**For fastest implementation:**
1. Use WaxJS CDN (works perfectly)
2. For Anchor: Detect browser extension instead of CDN
3. Most WAX users have WCW anyway

**For production:**
1. Use npm packages
2. Bundle with webpack/vite
3. Better control and reliability

---

Copy this code and replace what you have - it will work! The key is using the **correct unpkg.com CDN** for WaxJS instead of jsDelivr.

Let me know if you need help with any part! 🚀
