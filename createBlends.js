import { Api, JsonRpc, RpcError } from 'eosjs';
import { JsSignatureProvider } from 'eosjs/dist/eosjs-jssig.js';
import fetch from 'node-fetch';
import { TextDecoder, TextEncoder } from 'util';
import csv from 'csv-parser';
import fs from 'fs';

const privateKeys = ['5JE92EC8h77CFGCuoAnG35EBypfqgitCgJvmXUjiLdbV56XUV7b'];
const signatureProvider = new JsSignatureProvider(privateKeys);
const rpc = new JsonRpc('https://api.waxsweden.org', { fetch });
const api = new Api({ rpc, signatureProvider, textDecoder: new TextDecoder(), textEncoder: new TextEncoder() });

async function createBlend(blendData) {
  try {
    const ingredients = JSON.parse(blendData.ingredients).map(ingredient => ({
      ...ingredient,
      effect: [
        "TYPED_EFFECT",
        { type: 0 }
      ]
    }));

    const rolls = JSON.parse(blendData.rolls);

    const transactionData = {
      actions: [{
        account: 'blend.nefty',
        name: 'createblend',
        authorization: [{
          actor: blendData.authorized_account,
          permission: 'active',
        }],
        data: {
          authorized_account: blendData.authorized_account,
          name: blendData.name,
          collection_name: blendData.collection_name,
          ingredients: ingredients.map(ingredient => ["TEMPLATE_INGREDIENT", ingredient]),
          rolls: [{
            outcomes: rolls.map(roll => ({
              odds: roll.odds,
              results: roll.results.map(result => ["ON_DEMAND_NFT_RESULT", result])
            })),
            total_odds: rolls.reduce((total, roll) => total + roll.odds, 0)
          }],
          start_time: parseInt(blendData.start_time),
          end_time: parseInt(blendData.end_time),
          max_uses: parseInt(blendData.max_uses),
          display_data: blendData.display_data,
          security_id: parseInt(blendData.security_id),
          is_hidden: blendData.is_hidden === 'true' || blendData.is_hidden === true,
          category: blendData.category,
          account_limit: parseInt(blendData.account_limit),
          account_limit_cooldown: parseInt(blendData.account_limit_cooldown)
        }
      }]
    };

    console.log("Transaction Data:", JSON.stringify(transactionData, null, 2));

    const result = await api.transact(transactionData, {
      blocksBehind: 3,
      expireSeconds: 30,
    });

    console.log(result);
    return true;
  } catch (e) {
    console.error('Caught exception:', e);
    if (e instanceof RpcError) {
      console.error(JSON.stringify(e.json, null, 2));
    }
    return false;
  }
}

function processCSV(filePath) {
  const blends = [];

  return new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        blends.push(row);
      })
      .on('end', () => {
        resolve(blends);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
}

async function processBlends(filePath) {
  const blends = await processCSV(filePath);

  for (const blendData of blends) {
    let success = false;
    for (let attempt = 0; attempt < 5; attempt++) {
      success = await createBlend(blendData);
      if (success) break;
      console.log(`Retrying blend creation (${attempt + 1}/5) for: ${blendData.name}`);
    }
    if (!success) {
      console.log(`Failed to create blend after 5 attempts: ${blendData.name}`);
      break;
    }
  }
}

processBlends('blends.csv');
