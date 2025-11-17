const entityService = require('../services/entityService');
const { createGenesis, appendBlock, loadChain } = require('../services/chainService');

// Create department: create entity, create department genesis block
async function createDepartment(req, res) {
  const { name, meta } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const dept = entityService.createDepartment(name, meta || {});
  // create genesis block for department with prev_hash '0'
  const tx = { type: 'department_create', name, meta, deptId: dept.id, timestamp: new Date().toISOString() };
  const block = createGenesis('department', dept.id, tx, '0');
  return res.json({ dept, genesis: block });
}

function listDepartments(req, res) {
  const list = entityService.listDepartments();
  return res.json(list);
}

async function updateDepartment(req, res) {
  const { id } = req.params;
  const fields = req.body;
  const dept = entityService.findDepartment(id);
  if (!dept) return res.status(404).json({ error: 'not found yess' });
  const updated = entityService.updateDepartment(id, fields);
  // append update block to department chain
  const tx = { type: 'department_update', deptId: id, fields, timestamp: new Date().toISOString() };
  const block = appendBlock('department', id, tx);
  return res.json({ updated, updateBlock: block });
}

async function deleteDepartment(req, res) {
  const { id } = req.params;
  const dept = entityService.findDepartment(id);
  if (!dept) return res.status(404).json({ error: 'not found' });
  // mark entity as deleted in the entities store so UI can reflect deletion
  entityService.updateDepartment(id, { deleted: true, deletedAt: new Date().toISOString() });
  // append deleted status block (do not remove historical blocks)
  const tx = { type: 'department_delete', deptId: id, status: 'deleted', timestamp: new Date().toISOString() };
  const block = appendBlock('department', id, tx);
  return res.json({ deleted: true, deletedBlock: block });
}

async function getDeptChain(req, res) {
  const { id } = req.params;
  const dept = entityService.findDepartment(id);
  if (!dept) return res.status(404).json({ error: 'not found' });
  const chain = loadChain('department', id);
  return res.json(chain);
}

module.exports = { createDepartment, listDepartments, updateDepartment, deleteDepartment, getDeptChain };
