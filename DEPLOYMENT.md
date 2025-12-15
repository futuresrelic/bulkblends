# Railway Deployment Guide

## Quick Deploy to Railway

### 1. Prerequisites
- GitHub repository connected to Railway
- Railway account (free tier available)

### 2. Deploy Steps

#### Option A: Deploy from GitHub (Recommended)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Add web dashboard"
   git push origin claude/wax-bulk-blend-automation-fZlaw
   ```

2. **Connect to Railway**
   - Go to [railway.app](https://railway.app)
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose `futuresrelic/bulkblends`
   - Select branch: `claude/wax-bulk-blend-automation-fZlaw`

3. **Set Environment Variables**
   In Railway dashboard, go to Variables and add:
   ```
   WAX_PRIVATE_KEY=your_private_key_here
   WAX_ACCOUNT=futuresrelic
   WAX_RPC_ENDPOINT=https://api.waxsweden.org
   NEFTY_CONTRACT=blend.nefty
   PORT=3000
   ```

4. **Deploy**
   - Railway will automatically build and deploy
   - You'll get a URL like: `https://your-app.railway.app`

#### Option B: Railway CLI

1. **Install Railway CLI**
   ```bash
   npm i -g @railway/cli
   ```

2. **Login**
   ```bash
   railway login
   ```

3. **Initialize Project**
   ```bash
   railway init
   ```

4. **Add Variables**
   ```bash
   railway variables set WAX_PRIVATE_KEY=your_key_here
   railway variables set WAX_ACCOUNT=futuresrelic
   ```

5. **Deploy**
   ```bash
   railway up
   ```

### 3. Post-Deployment

1. **Get Your URL**
   - Railway will provide a public URL
   - Format: `https://bulkblends-production-xxxx.up.railway.app`

2. **Test the Deployment**
   - Visit your URL
   - Click "Test Connection" button
   - Should see: "Connected to WAX!"

3. **Configure Domain (Optional)**
   - In Railway settings, add custom domain
   - Point your DNS to Railway

### 4. Environment Variables Reference

Required variables for Railway:

```bash
# WAX Configuration
WAX_PRIVATE_KEY=5JE...  # Your actual private key
WAX_ACCOUNT=futuresrelic
WAX_RPC_ENDPOINT=https://api.waxsweden.org

# NeftyBlocks
NEFTY_CONTRACT=blend.nefty

# Server Configuration
PORT=3000  # Railway will auto-assign, but you can set it
NODE_ENV=production

# Optional - Override defaults
LOG_DIRECTORY=/tmp/logs  # Railway uses /tmp for temp storage
MAX_RETRIES=5
BLOCKS_BEHIND=3
EXPIRE_SECONDS=30
```

### 5. Monitoring

Railway provides:
- **Logs**: View real-time application logs
- **Metrics**: CPU, Memory, Network usage
- **Deployments**: History of all deployments

Access via Railway dashboard.

### 6. Updating the App

```bash
# Make changes locally
git add .
git commit -m "Update feature"
git push

# Railway auto-deploys on push!
```

### 7. Cost

**Railway Free Tier:**
- $5 free credit per month
- More than enough for this app
- No credit card required initially

### 8. Troubleshooting

**Build Fails:**
- Check Railway build logs
- Ensure all dependencies in package.json
- Verify Node version compatibility

**App Crashes:**
- Check runtime logs in Railway
- Verify environment variables are set
- Ensure WAX_PRIVATE_KEY is valid

**Can't Connect to WAX:**
- Verify WAX_RPC_ENDPOINT is accessible
- Check private key permissions
- Test with CLI: `npm run cli test`

### 9. Security Notes

- **NEVER** commit `.env` file
- Environment variables are encrypted in Railway
- Use Railway's secret management
- Rotate keys regularly

### 10. Alternative Platforms

If Railway doesn't work, try:

**Render.com:**
- Similar to Railway
- Free tier available
- Deploy from GitHub

**Fly.io:**
- More complex but powerful
- Free tier: 3GB storage
- Requires Docker knowledge

**Heroku:**
- Classic platform
- Free tier removed (now paid only)
- Still reliable

## Local Development

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Edit .env with your keys

# Start server
npm start

# Open browser
http://localhost:3000
```

## Production Checklist

- [ ] Environment variables set in Railway
- [ ] `.env` file NOT committed to git
- [ ] Test connection works
- [ ] Upload test CSV successfully
- [ ] Create test blend (dry-run)
- [ ] Check logs are writing
- [ ] Verify delete functionality (dry-run)
- [ ] Set up monitoring/alerts
- [ ] Document your deployment URL
- [ ] Test on mobile devices

## Support

- Railway Docs: https://docs.railway.app
- Railway Discord: https://discord.gg/railway
- This project: https://github.com/futuresrelic/bulkblends
