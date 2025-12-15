/*
 * ⚠️  DEPRECATED - This file is kept for reference only
 *
 * Please use the new CLI tool instead:
 *   node src/cli.js test
 *
 * See README.md for full documentation
 */

import { Api, JsonRpc, RpcError } from 'eosjs';
import { JsSignatureProvider } from 'eosjs/dist/eosjs-jssig.js';
import fetch from 'node-fetch';
import { TextDecoder, TextEncoder } from 'util';
import dotenv from 'dotenv';

dotenv.config();

if (!process.env.WAX_PRIVATE_KEY) {
  console.error('ERROR: WAX_PRIVATE_KEY not found in .env file');
  console.error('Please create a .env file based on .env.example');
  console.error('Please use: node src/cli.js test');
  process.exit(1);
}

const privateKeys = [process.env.WAX_PRIVATE_KEY];
const signatureProvider = new JsSignatureProvider(privateKeys);

const rpc = new JsonRpc(process.env.WAX_RPC_ENDPOINT || 'https://api.waxsweden.org', { fetch });
const api = new Api({ rpc, signatureProvider, textDecoder: new TextDecoder(), textEncoder: new TextEncoder() });

async function testConnection() {
  try {
    const info = await rpc.get_info();
    console.log("Blockchain Info:", info);
  } catch (e) {
    console.error('Caught exception:', e);
    if (e instanceof RpcError) {
      console.error(JSON.stringify(e.json, null, 2));
    }
  }
}

testConnection();
