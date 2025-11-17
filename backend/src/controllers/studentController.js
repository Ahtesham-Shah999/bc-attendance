const entityService = require('../services/entityService');
const { createGenesis, appendBlock, loadChain } = require('../services/chainService');

async function createStudent(req, res) {
  const { classId } = req.params;
  const { name, rollNo, departmentId, meta } = req.body;
  // ensure class exists
  const cls = entityService.findClass(classId);
  if (!cls) return res.status(404).json({ error: 'class not found' });
  // load class latest hash
  const classChain = loadChain('class', classId);
  const classLatestHash = classChain.latestHash() || '0';
  const student = entityService.createStudent(name, rollNo, departmentId || cls.departmentId, classId, meta || {});
  // create student genesis prev_hash = classLatestHash
  const tx = { type: 'student_create', studentId: student.id, name, rollNo, departmentId: student.departmentId, classId, timestamp: new Date().toISOString() };
  const block = createGenesis('student', student.id, tx, classLatestHash);
  return res.json({ student, genesis: block });
}

function listStudents(req, res) {
  const list = entityService.listStudents();
  // allow search query ?q= or ?rollNo=
  const { q, rollNo } = req.query;
  let filtered = list;
  if (q) filtered = filtered.filter(s => s.name.toLowerCase().includes(q.toLowerCase()));
  if (rollNo) filtered = filtered.filter(s => s.rollNo === rollNo);
  return res.json(filtered);
}

async function updateStudent(req, res) {
  const { id } = req.params;
  const fields = req.body;
  const student = entityService.findStudent(id);
  if (!student) return res.status(404).json({ error: 'student not found' });
  const updated = entityService.updateStudent(id, fields);
  const tx = { type: 'student_update', studentId: id, fields, timestamp: new Date().toISOString() };
  const block = appendBlock('student', id, tx);
  return res.json({ updated, updateBlock: block });
}

async function deleteStudent(req, res) {
  const { id } = req.params;
  const student = entityService.findStudent(id);
  if (!student) return res.status(404).json({ error: 'student not found' });
  // mark student as deleted in entities store so UI can reflect deletion
  entityService.updateStudent(id, { deleted: true, deletedAt: new Date().toISOString() });
  // append deleted block (do not remove chain or history)
  const tx = { type: 'student_delete', studentId: id, status: 'deleted', timestamp: new Date().toISOString() };
  const block = appendBlock('student', id, tx);
  return res.json({ deleted: true, deletedBlock: block });
}

async function getStudentChain(req, res) {
  const { id } = req.params;
  const student = entityService.findStudent(id);
  if (!student) return res.status(404).json({ error: 'student not found' });
  const chain = loadChain('student', id);
  return res.json(chain);
}

module.exports = { createStudent, listStudents, updateStudent, deleteStudent, getStudentChain };
