# WAX Bulk Blends

Automated bulk creation and deletion of NeftyBlocks blends for the WAX Blockchain.

## 🌐 Web Dashboard (NEW!)

**No command line needed!** Access the beautiful web interface:

- 📤 **Drag & drop CSV upload**
- 👁️ **Visual blend preview** with validation
- ▶️ **One-click execution** with real-time progress
- 📊 **Live progress tracking** and logs
- 📱 **Mobile responsive** design
- 🎨 **Modern, intuitive UI**

### Quick Start Web App

```bash
npm install
npm start
# Open http://localhost:3000
```

**Deploy to Railway:** See [DEPLOYMENT.md](DEPLOYMENT.md) for one-click cloud deployment!

## Features

### Web Dashboard
- **Drag & Drop Upload**: Simply drop your CSV file
- **Visual Preview**: See all blends before creating
- **Real-time Progress**: Watch blends being created live
- **Dry-Run Mode**: Test without executing transactions
- **Log Viewer**: Browse success/error logs in the UI
- **Delete Manager**: Bulk delete with visual confirmation

### CLI Tool
- **Bulk Creation**: Create multiple blends from a CSV configuration file
- **Bulk Deletion**: Delete blends by ID range
- **Preview Mode**: Preview blends before creation
- **Dry-Run Mode**: Simulate operations without executing transactions
- **Auto-Retry**: Configurable retry logic for failed transactions
- **Detailed Logging**: CSV logs for success and error tracking
- **Secure Configuration**: Environment-based configuration with `.env` file
- **Interactive CLI**: User-friendly command-line interface with confirmations

## Installation

### Prerequisites

- Node.js 16+ installed
- WAX wallet with active permissions
- Private key for your WAX account

### Setup

1. Clone the repository:
```bash
git clone https://github.com/futuresrelic/bulkblends.git
cd bulkblends
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from the example:
```bash
cp .env.example .env
```

4. Edit `.env` and add your configuration:
```bash
nano .env  # or use your preferred editor
```

**Required configuration:**
- `WAX_PRIVATE_KEY`: Your WAX wallet private key
- `WAX_ACCOUNT`: Your WAX account name

## Usage

### Test Connection

Test your WAX connection and configuration:

```bash
npm run start test
```

### Preview Blends

Preview blends from CSV without creating them:

```bash
npm run start preview -- -f blends.csv
```

### Create Blends

Create blends from CSV file:

```bash
# Interactive mode (with confirmation)
npm run start create -- -f blends.csv

# Skip confirmation
npm run start create -- -f blends.csv -y

# Dry-run (preview without creating)
npm run start create -- -f blends.csv --dry-run
```

### Delete Blends

Delete blends by ID range:

```bash
# Delete blends 100-110 (with confirmation)
npm run start delete -- -s 100 -e 110

# Skip confirmation
npm run start delete -- -s 100 -e 110 -y

# Dry-run (preview without deleting)
npm run start delete -- -s 100 -e 110 --dry-run

# Use different account
npm run start delete -- -s 100 -e 110 -a myotheraccount
```

## CLI Commands

### `create`

Create blends from a CSV file.

**Options:**
- `-f, --file <path>` - Path to CSV file (default: "blends.csv")
- `--dry-run` - Preview without creating
- `-y, --yes` - Skip confirmation prompt

**Example:**
```bash
node src/cli.js create -f myblends.csv
```

### `delete`

Delete blends by ID range.

**Options:**
- `-s, --start <id>` - Start blend ID (required)
- `-e, --end <id>` - End blend ID (required)
- `-a, --account <name>` - Authorized account (optional)
- `--dry-run` - Preview without deleting
- `-y, --yes` - Skip confirmation prompt

**Example:**
```bash
node src/cli.js delete -s 595 -e 601
```

### `preview`

Preview blends from CSV without creating.

**Options:**
- `-f, --file <path>` - Path to CSV file (default: "blends.csv")

**Example:**
```bash
node src/cli.js preview
```

### `test`

Test WAX connection and configuration.

**Example:**
```bash
node src/cli.js test
```

## CSV Format

The CSV file should have the following columns:

| Column | Description | Example |
|--------|-------------|---------|
| `authorized_account` | WAX account name | `futuresrelic` |
| `name` | Blend name | `Mythic Mosaic #01` |
| `collection_name` | Collection name | `futuresrelic` |
| `ingredients` | JSON array of ingredients | `[{"amount":1,"collection_name":"futuresrelic","template_id":12345}]` |
| `rolls` | JSON array of possible outcomes | `[{"odds":100,"results":[{"template_id":67890}]}]` |
| `start_time` | Unix timestamp for start | `1722621600` |
| `end_time` | Unix timestamp for end (0 for unlimited) | `0` |
| `max_uses` | Maximum uses (0 for unlimited) | `0` |
| `display_data` | JSON display configuration | See example below |
| `security_id` | Security ID | `0` |
| `is_hidden` | Hidden blend flag | `true` or `1` |
| `category` | Category name | `Chapter Markers` |
| `account_limit` | Per-account limit | `0` |
| `account_limit_cooldown` | Cooldown in seconds | `0` |

### Example CSV Row

```csv
futuresrelic,Mythic Mosaic #01,futuresrelic,"[{""amount"":1,""collection_name"":""futuresrelic"",""template_id"":217679},{""amount"":1,""collection_name"":""futuresrelic"",""template_id"":247024}]","[{""odds"":1,""results"":[{""template_id"":251276}]}]",1722621600,0,0,"{""name"":""Mythic Mosaic #01"",""image"":"""",""video"":"""",""description"":"""",""animation"":{""result"":{""type"":""flying"",""data"":{""name_format"":""%data.name%""}},""drawing"":{""type"":""video"",""data"":{},""bg_color"":""#000000""}}}",0,1,Chapter Markers,0,0
```

## Logging

All operations are logged to CSV files in the `logs/` directory:

- **Success Log**: `logs/success.csv` - Successful transactions with transaction IDs
- **Error Log**: `logs/errors.csv` - Failed operations with error messages

### Log Format

**success.csv:**
```csv
timestamp,blend_name,transaction_id,details
2025-12-15T10:30:00.000Z,Mythic Mosaic #01,abc123def456,Attempt 1
```

**errors.csv:**
```csv
timestamp,blend_name,error_message,details
2025-12-15T10:35:00.000Z,Mythic Mosaic #02,Transaction failed,All 5 attempts failed
```

## Configuration

All configuration is managed through the `.env` file:

```bash
# WAX Configuration
WAX_PRIVATE_KEY=your_private_key_here
WAX_RPC_ENDPOINT=https://api.waxsweden.org
WAX_ACCOUNT=futuresrelic

# NeftyBlocks Contract
NEFTY_CONTRACT=blend.nefty

# Logging
LOG_DIRECTORY=./logs
LOG_SUCCESS_FILE=success.csv
LOG_ERROR_FILE=errors.csv

# Transaction Settings
BLOCKS_BEHIND=3
EXPIRE_SECONDS=30

# Retry Settings
MAX_RETRIES=5
```

## Project Structure

```
bulkblends/
├── src/
│   ├── cli.js          # CLI entry point
│   ├── config.js       # Configuration loader
│   ├── wax.js          # WAX blockchain client
│   ├── parser.js       # CSV parsing utilities
│   ├── logger.js       # Logging system
│   └── preview.js      # Preview/display utilities
├── logs/               # Log files directory
│   ├── success.csv     # Success log
│   └── errors.csv      # Error log
├── blends.csv          # Example blend configurations
├── .env.example        # Environment template
├── .env                # Your configuration (not committed)
├── package.json        # Dependencies
└── README.md           # This file
```

## Security

- **Never commit your `.env` file** - It contains your private key
- The `.gitignore` file is configured to exclude `.env` by default
- Store your private key securely
- Use environment variables in production

## Troubleshooting

### "Configuration validation failed"

Make sure you've created a `.env` file and filled in all required values:
```bash
cp .env.example .env
nano .env
```

### "Failed to connect to WAX network"

- Check your internet connection
- Verify `WAX_RPC_ENDPOINT` in `.env`
- Try a different RPC endpoint

### "Invalid JSON in ingredients/rolls field"

- Ensure JSON is properly escaped in CSV
- Use double quotes (`""`) instead of single quotes in CSV cells
- Validate your CSV format

### Transaction failures

- Ensure your account has sufficient resources (CPU/NET/RAM)
- Check that template IDs exist and are accessible
- Verify your private key has the correct permissions

## Examples

### Create 10 blends with auto-retry

```bash
node src/cli.js create -f blends.csv -y
```

### Preview before creating

```bash
node src/cli.js preview -f blends.csv
```

### Delete range of blends

```bash
node src/cli.js delete -s 100 -e 150 -y
```

### Test connection

```bash
node src/cli.js test
```

## API Reference

See [NeftyBlocks Blends Documentation](docs/neftyblocks%20blends.pdf) for details on the blend structure and API.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - See LICENSE file for details

## Support

For issues and questions:
- GitHub Issues: https://github.com/futuresrelic/bulkblends/issues
- NeftyBlocks: https://neftyblocks.com

## Credits

Built by [@futuresrelic](https://github.com/futuresrelic) for the WAX community.
