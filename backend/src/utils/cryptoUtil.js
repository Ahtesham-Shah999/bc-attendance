const crypto = require('crypto');

function computeHash({ index, timestamp, transactions, prev_hash, nonce }) {
  // must include timestamp, transactions, prev_hash, nonce
  const payload = `${index}|${timestamp}|${JSON.stringify(transactions)}|${prev_hash}|${nonce}`;
  return crypto.createHash('sha256').update(payload).digest('hex');
}

function mine({ index, timestamp, transactions, prev_hash, difficulty = 4 }) {
  const prefix = '0'.repeat(difficulty);
  let nonce = 0;
  let hash = '';
  while (true) {
    hash = computeHash({ index, timestamp, transactions, prev_hash, nonce });
    if (hash.startsWith(prefix)) break;
    nonce++;
  }
  return { nonce, hash };
}

module.exports = { computeHash, mine };
