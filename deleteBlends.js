import { Api, JsonRpc, RpcError } from 'eosjs';
import { JsSignatureProvider } from 'eosjs/dist/eosjs-jssig.js';
import fetch from 'node-fetch';
import { TextDecoder, TextEncoder } from 'util';

// Replace with your private key
const privateKeys = ['5JE92EC8h77CFGCuoAnG35EBypfqgitCgJvmXUjiLdbV56XUV7b'];
const signatureProvider = new JsSignatureProvider(privateKeys);

const rpc = new JsonRpc('https://api.waxsweden.org', { fetch });
const api = new Api({ rpc, signatureProvider, textDecoder: new TextDecoder(), textEncoder: new TextEncoder() });

// Define the range of blend IDs to delete
const startBlendId = 595;
const endBlendId = 601;
const authorizedAccount = 'futuresrelic';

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
