import { Api, JsonRpc, RpcError } from 'eosjs';
import { JsSignatureProvider } from 'eosjs/dist/eosjs-jssig.js';
import fetch from 'node-fetch';
import { TextDecoder, TextEncoder } from 'util';

const privateKeys = ['5JE92EC8h77CFGCuoAnG35EBypfqgitCgJvmXUjiLdbV56XUV7b'];
const signatureProvider = new JsSignatureProvider(privateKeys);

const rpc = new JsonRpc('https://api.waxsweden.org', { fetch });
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
