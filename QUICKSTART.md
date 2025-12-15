# Quick Start Guide

Get started with WAX Bulk Blends in 5 minutes!

## 1. Install Dependencies

```bash
npm install
```

## 2. Configure Your Environment

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env and add your credentials
nano .env  # or use your preferred editor
```

**Required settings in `.env`:**
```bash
WAX_PRIVATE_KEY=your_actual_private_key_here
WAX_ACCOUNT=your_wax_account_name
```

## 3. Test Your Configuration

```bash
node src/cli.js test
```

You should see:
```
✓ Configuration is valid
✓ Successfully connected to WAX network
```

## 4. Preview Your Blends

```bash
node src/cli.js preview -f blends.csv
```

This will show you all the blends that will be created without executing any transactions.

## 5. Create Blends (Dry Run First!)

```bash
# Dry run - simulate without creating
node src/cli.js create -f blends.csv --dry-run

# If everything looks good, create for real
node src/cli.js create -f blends.csv
```

## 6. Check Logs

Success and error logs are saved to:
- `logs/success.csv` - Successful creations with transaction IDs
- `logs/errors.csv` - Failed attempts with error messages

## Common Commands

```bash
# Preview blends
npm run preview

# Create blends (with confirmation)
npm run create

# Create blends (skip confirmation)
node src/cli.js create -y

# Delete blends by ID range
node src/cli.js delete -s 100 -e 110

# Test connection
npm run start test
```

## Tips

1. **Always preview first** - Use `--dry-run` or `preview` command
2. **Start small** - Test with 1-2 blends before bulk operations
3. **Check logs** - Review logs after operations to verify success
4. **Backup CSV** - Keep a copy of your blend configurations

## Troubleshooting

### "Configuration validation failed"
- Make sure you created `.env` file from `.env.example`
- Verify `WAX_PRIVATE_KEY` and `WAX_ACCOUNT` are set

### "Failed to connect to WAX network"
- Check your internet connection
- Try a different RPC endpoint in `.env`

### Transaction failures
- Ensure your account has sufficient CPU/NET/RAM
- Verify template IDs exist and are accessible
- Check that your private key has correct permissions

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Customize your CSV blend configurations
- Set up automation with cron jobs or GitHub Actions
- Consider deploying with a web frontend

## Security Reminder

- **NEVER** commit your `.env` file to git
- **NEVER** share your private key
- Store credentials securely in production

## Support

- GitHub Issues: https://github.com/futuresrelic/bulkblends/issues
- Documentation: See README.md
- NeftyBlocks: https://neftyblocks.com
