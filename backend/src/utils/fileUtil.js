const fs = require('fs');
const path = require('path');

function ensureDataDir() {
  const base = path.resolve(__dirname, '..', 'data');
  if (!fs.existsSync(base)) fs.mkdirSync(base);
  const chains = path.join(base, 'chains');
  if (!fs.existsSync(chains)) fs.mkdirSync(chains);
  return base;
}

function readEntities() {
  ensureDataDir();
  const file = path.resolve(__dirname, '..', 'data', 'entities.json');
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify({ departments: [], classes: [], students: [] }, null, 2));
  }
  const raw = fs.readFileSync(file);
  return JSON.parse(raw);
}

function writeEntities(obj) {
  const file = path.resolve(__dirname, '..', 'data', 'entities.json');
  fs.writeFileSync(file, JSON.stringify(obj, null, 2));
}

function readChainFile(filename) {
  const file = path.resolve(__dirname, '..', 'data', 'chains', filename);
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file);
  return JSON.parse(raw);
}

function writeChainFile(filename, obj) {
  const file = path.resolve(__dirname, '..', 'data', 'chains', filename);
  fs.writeFileSync(file, JSON.stringify(obj, null, 2));
}

module.exports = { readEntities, writeEntities, readChainFile, writeChainFile, ensureDataDir };
