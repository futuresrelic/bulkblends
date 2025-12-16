# WAX NFT Holder Rewards System - Project Specification

## 🎯 Project Overview

Build a web-based NFT rewards claiming system where users can:
1. Connect their WAX wallet (Wax Cloud Wallet or Anchor)
2. System checks if they hold specific whitelisted NFT templates
3. Users can claim reward NFTs on a time-based cooldown
4. Admin panel to configure whitelist and rewards

---

## 🚀 Core Features (Phase 1 - MVP)

### 1. Wallet Authentication
- **Wallet Support:**
  - Wax Cloud Wallet (WCW) integration
  - Anchor Wallet integration
  - Auto-detect which wallet user has
  - "Connect Wallet" button with wallet selection

- **User Experience:**
  - One-click wallet connection
  - Display connected account name
  - "Disconnect" option
  - Persist session (remember user)

### 2. NFT Holder Verification
- **Check User Holdings:**
  - Query WAX blockchain for user's NFTs
  - Filter by collection name
  - Check for specific template IDs (whitelist)
  - Display which whitelisted NFTs user owns

- **Whitelist Logic:**
  - Admin configures which template IDs are eligible
  - User must hold at least ONE whitelisted template
  - Show visual feedback (✅ Eligible / ❌ Not Eligible)

### 3. Reward Claiming System
- **Claim Button:**
  - Only enabled if user holds whitelisted NFT
  - Only enabled if cooldown expired
  - Mints new NFT to user's wallet
  - Shows transaction success/failure

- **Time-Based Cooldown:**
  - Each whitelisted template has claim timestamp
  - Calculate time until next claim
  - Display countdown timer (e.g., "Next claim in: 23h 45m 12s")
  - Cooldown period configurable per template (e.g., 24 hours)

- **Minting Process:**
  - Use template ID configured in admin panel
  - Mint to user's connected wallet
  - Increment mint number automatically
  - Show transaction ID on success

### 4. Admin Panel (Protected)
- **Configuration Interface:**
  - Add/remove whitelist template IDs
  - Set reward template ID (what to mint)
  - Configure cooldown duration (hours)
  - Set collection name
  - View claim history/stats

- **Admin Authentication:**
  - Password protected
  - Or wallet-based (specific accounts only)

- **Settings to Configure:**
  ```
  Whitelist Templates: [217679, 217680, 217682, ...]
  Reward Template: 251276
  Cooldown Hours: 24
  Collection Name: futuresrelic
  Max Claims Per Template: Unlimited (or set limit)
  ```

---

## 📱 User Interface Design

### Landing Page (Not Connected)
```
┌─────────────────────────────────────────┐
│  🎨 NFT Holder Rewards                  │
│                                          │
│  Connect your wallet to claim rewards!  │
│                                          │
│  [Connect Wallet ▼]                     │
│    ├─ Wax Cloud Wallet                  │
│    └─ Anchor                             │
│                                          │
│  How it works:                           │
│  1. Connect wallet                       │
│  2. Hold eligible NFTs                   │
│  3. Claim rewards every 24h             │
└─────────────────────────────────────────┘
```

### Dashboard (Connected & Eligible)
```
┌─────────────────────────────────────────┐
│  Connected: futuresrelic      [Logout]  │
├─────────────────────────────────────────┤
│                                          │
│  ✅ You are eligible!                   │
│                                          │
│  Your Whitelisted NFTs:                 │
│  ┌────────────────────────────────┐    │
│  │ 📦 Mythic Mosaic #01           │    │
│  │ Template: 217679               │    │
│  │ ⏰ Next claim: 2h 30m 15s      │    │
│  │ [Claim Reward] (disabled)      │    │
│  └────────────────────────────────┘    │
│                                          │
│  ┌────────────────────────────────┐    │
│  │ 📦 Epic Mosaic #03             │    │
│  │ Template: 217578               │    │
│  │ ✅ Ready to claim!              │    │
│  │ [Claim Reward] 🎁              │    │
│  └────────────────────────────────┘    │
│                                          │
│  Claim History:                         │
│  • Dec 15, 3:00 PM - Claimed reward    │
│  • Dec 14, 3:15 PM - Claimed reward    │
└─────────────────────────────────────────┘
```

### Dashboard (Connected & Not Eligible)
```
┌─────────────────────────────────────────┐
│  Connected: randomuser        [Logout]  │
├─────────────────────────────────────────┤
│                                          │
│  ❌ No eligible NFTs found               │
│                                          │
│  You need to hold one of these NFTs:    │
│  • Template 217679 - Mythic Mosaic #01  │
│  • Template 217680 - Mythic Mosaic #02  │
│  • Template 217682 - Mythic Mosaic #03  │
│  ...                                     │
│                                          │
│  [View on NeftyBlocks]                  │
└─────────────────────────────────────────┘
```

### Admin Panel
```
┌─────────────────────────────────────────┐
│  🔧 Admin Configuration                  │
├─────────────────────────────────────────┤
│                                          │
│  Whitelist Template IDs:                │
│  [217679, 217680, 217682]  [Add] [Save] │
│                                          │
│  Reward Template ID:                    │
│  [251276]                     [Save]    │
│                                          │
│  Cooldown Period:                       │
│  [24] hours                   [Save]    │
│                                          │
│  Collection Name:                       │
│  [futuresrelic]               [Save]    │
│                                          │
│  Statistics:                             │
│  • Total Claims: 142                    │
│  • Active Users: 38                     │
│  • Last Claim: 5 minutes ago            │
│                                          │
│  Recent Claims:                          │
│  futuresrelic - Template 217679 - 2m ago│
│  anotheruser  - Template 217680 - 15m   │
└─────────────────────────────────────────┘
```

---

## 🛠️ Technical Implementation

### Tech Stack
**Frontend:**
- HTML/CSS/JavaScript (vanilla or React)
- WAX wallet integration libraries:
  - `waxjs` for WCW
  - `anchor-link` for Anchor
- Real-time countdown timers
- Responsive design (mobile-friendly)

**Backend:**
- Node.js + Express
- Database (SQLite or PostgreSQL):
  - Store claim history
  - Store cooldown timestamps
  - Store admin configuration

**Blockchain:**
- WAX blockchain (mainnet)
- AtomicAssets API for NFT queries
- EOSJS for minting transactions

### API Endpoints

```javascript
// Authentication
POST   /api/auth/login          // Wallet login
POST   /api/auth/logout         // Disconnect wallet

// User endpoints
GET    /api/user/holdings       // Get user's NFTs
GET    /api/user/eligibility    // Check if eligible
GET    /api/user/claims         // Get claim history
POST   /api/user/claim          // Claim reward
GET    /api/user/cooldowns      // Get remaining cooldown times

// Admin endpoints (protected)
GET    /api/admin/config        // Get current config
POST   /api/admin/config        // Update config
GET    /api/admin/stats         // Get statistics
GET    /api/admin/claims        // Get all claims
```

### Database Schema

```sql
-- Configuration table
CREATE TABLE config (
  id INTEGER PRIMARY KEY,
  whitelist_templates TEXT,  -- JSON array
  reward_template INTEGER,
  cooldown_hours INTEGER,
  collection_name TEXT
);

-- Claims table
CREATE TABLE claims (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  wallet_account TEXT NOT NULL,
  template_id INTEGER NOT NULL,
  reward_template INTEGER NOT NULL,
  transaction_id TEXT NOT NULL,
  claimed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  next_claim_at TIMESTAMP NOT NULL
);

-- Admin accounts table (optional)
CREATE TABLE admin_accounts (
  wallet_account TEXT PRIMARY KEY,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Key Functions

```javascript
// Check user holdings
async function getUserHoldings(account) {
  // Query AtomicAssets API
  // Return array of assets user owns
}

// Check eligibility
async function checkEligibility(account, whitelistTemplates) {
  const holdings = await getUserHoldings(account);
  return holdings.filter(nft =>
    whitelistTemplates.includes(nft.template.template_id)
  );
}

// Check cooldown
async function getCooldownStatus(account, templateId) {
  // Query database for last claim
  // Calculate remaining time
  // Return { canClaim: boolean, remainingTime: seconds }
}

// Mint reward
async function mintReward(toAccount, templateId) {
  // Use EOSJS to mint NFT
  // Update database with claim record
  // Return transaction ID
}

// Countdown timer (frontend)
function startCountdown(targetTimestamp) {
  // Update every second
  // Display: "23h 45m 12s"
  // Enable claim button when reaches zero
}
```

---

## 🔐 Security Considerations

1. **Wallet Security:**
   - Never request private keys
   - Use official wallet APIs only
   - Validate all wallet signatures

2. **Admin Panel:**
   - Password or wallet-based authentication
   - Whitelist specific admin accounts
   - Rate limiting on config changes

3. **Claiming:**
   - Verify holdings on server-side (don't trust client)
   - Check cooldown server-side before minting
   - Prevent duplicate claims (transaction locking)

4. **Rate Limiting:**
   - Limit API requests per user
   - Prevent spam claims
   - Block suspicious activity

---

## 📋 User Flow Example

1. **User visits site**
   - Sees "Connect Wallet" button

2. **User connects wallet**
   - Chooses WCW or Anchor
   - Authorizes connection
   - Site shows "Connected: username"

3. **System checks holdings**
   - Queries AtomicAssets for user's NFTs
   - Filters by collection + whitelist templates
   - Displays eligible NFTs

4. **User sees status:**
   - If eligible: Shows NFTs with countdown timers
   - If not eligible: Shows which NFTs needed

5. **User clicks "Claim Reward":**
   - System checks cooldown (server-side)
   - If ready: Mints reward NFT
   - If not ready: Shows remaining time

6. **Transaction executes:**
   - Wallet prompts for approval
   - NFT minted to user's account
   - Success message with TX ID
   - Cooldown timer resets

---

## 🎨 Design Requirements

- **Modern, clean interface**
- **Purple/gradient theme** (similar to existing dashboard)
- **Mobile responsive**
- **Smooth animations**
- **Clear status indicators** (eligible/not eligible)
- **Prominent claim button** when ready
- **Visual countdown timer** (circular or bar)

---

## 📦 Deliverables

1. **Web Application:**
   - Responsive HTML/CSS/JS
   - Wallet integration working
   - Claiming system functional

2. **Admin Panel:**
   - Configuration interface
   - Statistics dashboard

3. **Backend API:**
   - All endpoints implemented
   - Database migrations

4. **Documentation:**
   - Setup instructions
   - Admin guide
   - User guide

5. **Deployment:**
   - Railway/Vercel/Netlify ready
   - Environment variables documented

---

## 🚀 Future Features (Phase 2)

### Token Rewards
- Allow claiming FT tokens instead of/in addition to NFTs
- Configure token amount per claim
- Support multiple token types

### NFT Staking
- Lock NFTs in smart contract
- Earn hourly rewards while staked
- Unstake anytime
- Visual staking interface

### Advanced Features
- Multiple reward tiers (hold more = better rewards)
- Random reward selection (loot box style)
- Referral system
- Leaderboards
- Multi-collection support

---

## 🔧 Environment Variables

```bash
# WAX Configuration
WAX_PRIVATE_KEY=your_minting_key_here
WAX_ACCOUNT=futuresrelic
WAX_RPC_ENDPOINT=https://api.waxsweden.org

# AtomicAssets
ATOMIC_API=https://wax.api.atomicassets.io

# Collection
COLLECTION_NAME=futuresrelic

# Admin
ADMIN_PASSWORD=secure_password_here
ADMIN_ACCOUNTS=futuresrelic,admin2,admin3

# Database
DATABASE_URL=postgresql://...
# or
DATABASE_FILE=./database.sqlite

# Server
PORT=3000
NODE_ENV=production
```

---

## 📚 Resources

**WAX Development:**
- WAX Developer Portal: https://developer.wax.io
- AtomicAssets API: https://wax.api.atomicassets.io/docs
- WaxJS (WCW): https://github.com/worldwide-asset-exchange/waxjs
- Anchor Link: https://github.com/greymass/anchor-link

**Smart Contract (if needed later):**
- For token rewards: eosio.token contract
- For staking: Custom smart contract needed

**Testing:**
- WAX Testnet: https://testnet.waxsweden.org
- Test accounts via: https://waxsweden.org/testnet

---

## ✅ Acceptance Criteria

### Must Have (MVP):
- [ ] Users can connect wallet (WCW + Anchor)
- [ ] System checks user holdings correctly
- [ ] Eligible users can claim rewards
- [ ] Cooldown system works (24h default)
- [ ] Admin can configure whitelist/rewards
- [ ] Mobile responsive design
- [ ] Transaction success/error handling

### Nice to Have:
- [ ] Claim history display
- [ ] Multiple NFT support (claim from any held)
- [ ] Email notifications (optional)
- [ ] Discord integration (optional)

---

## 🎯 Success Metrics

- User can connect and claim reward in < 60 seconds
- 95%+ transaction success rate
- Mobile usable (tested on phones)
- Admin can update config in < 30 seconds
- Zero downtime deployments

---

## 🏁 Getting Started

1. Set up WAX wallet with minting permissions
2. Create test NFT templates on testnet
3. Build wallet connection UI first
4. Implement holdings checker
5. Add claiming logic
6. Build admin panel
7. Deploy to hosting platform

---

**Ready to build!** This spec is complete for another Claude Code session to implement the system.
