import { Api, JsonRpc, RpcError } from 'eosjs';
import { JsSignatureProvider } from 'eosjs/dist/eosjs-jssig.js';
import fetch from 'node-fetch';
import { TextDecoder, TextEncoder } from 'util';
import { config } from './config.js';

class WaxClient {
  constructor() {
    this.rpc = null;
    this.api = null;
    this.initialized = false;
  }

  initialize() {
    if (this.initialized) {
      return;
    }

    const privateKeys = [config.wax.privateKey];
    const signatureProvider = new JsSignatureProvider(privateKeys);

    this.rpc = new JsonRpc(config.wax.rpcEndpoint, { fetch });
    this.api = new Api({
      rpc: this.rpc,
      signatureProvider,
      textDecoder: new TextDecoder(),
      textEncoder: new TextEncoder()
    });

    this.initialized = true;
  }

  async testConnection() {
    this.initialize();
    try {
      const info = await this.rpc.get_info();
      return {
        success: true,
        data: info
      };
    } catch (e) {
      return {
        success: false,
        error: e.message
      };
    }
  }

  async createBlend(blendData) {
    this.initialize();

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
          account: config.nefty.contract,
          name: 'createblend',
          authorization: [{
            actor: blendData.authorized_account || config.wax.account,
            permission: 'active',
          }],
          data: {
            authorized_account: blendData.authorized_account || config.wax.account,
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
            is_hidden: blendData.is_hidden === 'true' || blendData.is_hidden === true || blendData.is_hidden === 1,
            category: blendData.category,
            account_limit: parseInt(blendData.account_limit),
            account_limit_cooldown: parseInt(blendData.account_limit_cooldown)
          }
        }]
      };

      const result = await this.api.transact(transactionData, {
        blocksBehind: config.transaction.blocksBehind,
        expireSeconds: config.transaction.expireSeconds,
      });

      return {
        success: true,
        transactionId: result.transaction_id,
        data: result
      };
    } catch (e) {
      let errorMessage = e.message;
      if (e instanceof RpcError) {
        errorMessage = JSON.stringify(e.json, null, 2);
      }

      return {
        success: false,
        error: errorMessage,
        exception: e
      };
    }
  }

  async deleteBlend(blendId, authorizedAccount = null) {
    this.initialize();

    try {
      const transactionData = {
        actions: [{
          account: config.nefty.contract,
          name: 'delblend',
          authorization: [{
            actor: authorizedAccount || config.wax.account,
            permission: 'active',
          }],
          data: {
            authorized_account: authorizedAccount || config.wax.account,
            name: '',
            blend_id: blendId
          }
        }]
      };

      const result = await this.api.transact(transactionData, {
        blocksBehind: config.transaction.blocksBehind,
        expireSeconds: config.transaction.expireSeconds,
      });

      return {
        success: true,
        transactionId: result.transaction_id,
        data: result
      };
    } catch (e) {
      let errorMessage = e.message;
      if (e instanceof RpcError) {
        errorMessage = JSON.stringify(e.json, null, 2);
      }

      return {
        success: false,
        error: errorMessage,
        exception: e
      };
    }
  }
}

export const waxClient = new WaxClient();
