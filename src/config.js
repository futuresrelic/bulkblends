import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env file
dotenv.config({ path: join(__dirname, '..', '.env') });

export const config = {
  // WAX Blockchain Settings
  wax: {
    privateKey: process.env.WAX_PRIVATE_KEY,
    rpcEndpoint: process.env.WAX_RPC_ENDPOINT || 'https://api.waxsweden.org',
    account: process.env.WAX_ACCOUNT || 'futuresrelic',
  },

  // NeftyBlocks Contract
  nefty: {
    contract: process.env.NEFTY_CONTRACT || 'blend.nefty',
  },

  // Logging Settings
  logging: {
    directory: process.env.LOG_DIRECTORY || './logs',
    successFile: process.env.LOG_SUCCESS_FILE || 'success.csv',
    errorFile: process.env.LOG_ERROR_FILE || 'errors.csv',
  },

  // Transaction Settings
  transaction: {
    blocksBehind: parseInt(process.env.BLOCKS_BEHIND || '3', 10),
    expireSeconds: parseInt(process.env.EXPIRE_SECONDS || '30', 10),
  },

  // Retry Settings
  retry: {
    maxRetries: parseInt(process.env.MAX_RETRIES || '5', 10),
  },
};

// Validate required configuration
export function validateConfig() {
  const errors = [];

  if (!config.wax.privateKey) {
    errors.push('WAX_PRIVATE_KEY is required in .env file');
  }

  if (!config.wax.account) {
    errors.push('WAX_ACCOUNT is required in .env file');
  }

  if (errors.length > 0) {
    throw new Error(
      `Configuration validation failed:\n  - ${errors.join('\n  - ')}\n\n` +
      `Please create a .env file based on .env.example and fill in the required values.`
    );
  }

  return true;
}
