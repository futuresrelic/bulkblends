/*
 * ⚠️  DEPRECATED - This file is kept for reference only
 *
 * Please use the new CLI tool instead:
 *   node src/cli.js delete -s 595 -e 601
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
  process.exit(1);
}

const privateKeys = [process.env.WAX_PRIVATE_KEY];
const signatureProvider = new JsSignatureProvider(privateKeys);

const rpc = new JsonRpc(process.env.WAX_RPC_ENDPOINT || 'https://api.waxsweden.org', { fetch });
const api = new Api({ rpc, signatureProvider, textDecoder: new TextDecoder(), textEncoder: new TextEncoder() });

// Define the range of blend IDs to delete
const startBlendId = 595;
const endBlendId = 601;
const authorizedAccount = process.env.WAX_ACCOUNT || 'futuresrelic';

async function deleteBlend(blendId) {
  try {
    const transactionData = {
      actions: [{
        account: 'blend.nefty',
        name: 'delblend',
        authorization: [{
          actor: authorizedAccount,
          permission: 'active',
        }],
        data: {
          authorized_account: authorizedAccount,
          name: '', // Name is not used for deletion
          blend_id: blendId
        }
      }]
    };

    console.log(`Deleting blend ID: ${blendId}`);
    const result = await api.transact(transactionData, {
      blocksBehind: 3,
      expireSeconds: 30,
    });

    console.log(result);
  } catch (e) {
    console.error(`Failed to delete blend ID ${blendId}:`, e);
    if (e instanceof RpcError) {
      console.error(JSON.stringify(e.json, null, 2));
    }
  }
}

async function main() {
  for (let blendId = startBlendId; blendId <= endBlendId; blendId++) {
    await deleteBlend(blendId);
  }
}

main().catch(console.error);
