const entityService = require('../services/entityService');
const { createGenesis, appendBlock, loadChain } = require('../services/chainService');
const { findDepartment } = require('../services/entityService');

async function createClass(req, res) {
  const { departmentId } = req.params;
  const { name, meta } = req.body;
  const dept = entityService.findDepartment(departmentId);
  if (!dept) return res.status(404).json({ error: 'department not found' });
  // find dept latest hash
  const deptChain = loadChain('department', departmentId);
  const deptLatestHash = deptChain.latestHash() || '0';
  const cls = entityService.createClass(name, departmentId, meta || {});
  // create class genesis prev_hash = deptLatestHash
  const tx = { type: 'class_create', classId: cls.id, name, meta, departmentId, timestamp: new Date().toISOString() };
  const block = createGenesis('class', cls.id, tx, deptLatestHash);
  // return created class and genesis block
  return res.json({ class: cls, genesis: block });
}

function listClasses(req, res) {
  const list = entityService.listClasses();
  return res.json(list);
}

async function updateClass(req, res) {
  const { id } = req.params;
  const fields = req.body;
  const cls = entityService.findClass(id);
  if (!cls) return res.status(404).json({ error: 'class not found' });
  const updated = entityService.updateClass(id, fields);
  const tx = { type: 'class_update', classId: id, fields, timestamp: new Date().toISOString() };
  const block = appendBlock('class', id, tx);
  return res.json({ updated, updateBlock: block });
}

async function deleteClass(req, res) {
  const { id } = req.params;
  const cls = entityService.findClass(id);
  if (!cls) return res.status(404).json({ error: 'class not found' });
  // mark class as deleted in entities store so UI reflects deletion
  entityService.updateClass(id, { deleted: true, deletedAt: new Date().toISOString() });
  const tx = { type: 'class_delete', classId: id, status: 'deleted', timestamp: new Date().toISOString() };
  const block = appendBlock('class', id, tx);
  return res.json({ deleted: true, deletedBlock: block });
}

async function getClassChain(req, res) {
  const { id } = req.params;
  const cls = entityService.findClass(id);
  if (!cls) return res.status(404).json({ error: 'class not found' });
  const chain = loadChain('class', id);
  return res.json(chain);
}

module.exports = { createClass, listClasses, updateClass, deleteClass, getClassChain };
