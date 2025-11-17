const { computeHash, mine } = require('../utils/cryptoUtil');
const Chain = require('../models/chain');
const { readChainFile, writeChainFile } = require('../utils/fileUtil');

const DIFFICULTY = 4; // '0000' requirement

function chainFilename(ownerType, ownerId) {
  return `${ownerType}_${ownerId}.json`;
}

function loadChain(ownerType, ownerId) {
  const fn = chainFilename(ownerType, ownerId);
  const raw = readChainFile(fn);
  if (!raw) return new Chain(ownerType, ownerId, []);
  return new Chain(raw.ownerType, raw.ownerId, raw.blocks || []);
}

function saveChain(chain) {
  const fn = chainFilename(chain.ownerType, chain.ownerId);
  writeChainFile(fn, { ownerType: chain.ownerType, ownerId: chain.ownerId, blocks: chain.blocks });
}

function createGenesis(ownerType, ownerId, transaction, prev_hash = '0') {
  const chain = loadChain(ownerType, ownerId);
  const index = 0;
  const timestamp = new Date().toISOString();
  const { nonce, hash } = mine({ index, timestamp, transactions: transaction, prev_hash, difficulty: DIFFICULTY });
  const block = { index, timestamp, transactions: transaction, prev_hash, nonce, hash };
  chain.blocks.push(block);
  saveChain(chain);
  return block;
}

function appendBlock(ownerType, ownerId, transaction) {
  const chain = loadChain(ownerType, ownerId);
  const index = chain.blocks.length;
  const timestamp = new Date().toISOString();
  const prev_hash = chain.latestHash() || '0';
  const { nonce, hash } = mine({ index, timestamp, transactions: transaction, prev_hash, difficulty: DIFFICULTY });
  const block = { index, timestamp, transactions: transaction, prev_hash, nonce, hash };
  chain.blocks.push(block);
  saveChain(chain);
  return block;
}

function validateChain(chain, expectedGenesisPrevHash = null) {
  if (!chain || !chain.blocks || !Array.isArray(chain.blocks)) return { valid: false, reason: 'chain format' };
  for (let i = 0; i < chain.blocks.length; i++) {
    const b = chain.blocks[i];
    const recomputed = computeHash({
      index: b.index,
      timestamp: b.timestamp,
      transactions: b.transactions,
      prev_hash: b.prev_hash,
      nonce: b.nonce
    });
    if (recomputed !== b.hash) {
      return { valid: false, reason: `Hash mismatch at index ${i}`, index: i };
    }
    if (!b.hash.startsWith('0'.repeat(DIFFICULTY))) {
      return { valid: false, reason: `PoW invalid at index ${i}`, index: i };
    }
    if (i === 0 && expectedGenesisPrevHash !== null && b.prev_hash !== expectedGenesisPrevHash) {
      return { valid: false, reason: `Genesis prev_hash mismatch`, index: i };
    }
    if (i > 0 && b.prev_hash !== chain.blocks[i - 1].hash) {
      return { valid: false, reason: `prev_hash mismatch at index ${i}`, index: i };
    }
  }
  return { valid: true };
}

module.exports = { loadChain, saveChain, createGenesis, appendBlock, validateChain };
