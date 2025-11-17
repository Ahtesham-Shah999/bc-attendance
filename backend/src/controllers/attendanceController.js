const entityService = require('../services/entityService');
const { appendBlock, loadChain } = require('../services/chainService');

async function markAttendance(req, res) {
  const { id } = req.params; // student id
  const { status, timestamp } = req.body; // status: Present|Absent|Leave
  if (!status || !['Present','Absent','Leave'].includes(status)) {
    return res.status(400).json({ error: 'status must be Present|Absent|Leave' });
  }
  const student = entityService.findStudent(id);
  if (!student) return res.status(404).json({ error: 'student not found' });
  const tx = {
    type: 'attendance',
    studentId: id,
    studentName: student.name,
    rollNo: student.rollNo,
    departmentId: student.departmentId,
    classId: student.classId,
    status,
    date: timestamp || new Date().toISOString()
  };
  const block = appendBlock('student', id, tx);
  return res.json({ attendanceBlock: block });
}

// Aggregation endpoints: attendance for a date, class, department
const { readEntities } = require('../utils/fileUtil'); // inline quick aggregation
function getAttendanceAggregation(req, res) {
  // query params: date=YYYY-MM-DD, classId, departmentId
  const { date, classId, departmentId } = req.query;
  const ents = readEntities();
  const students = ents.students.filter(s => {
    if (classId && s.classId !== classId) return false;
    if (departmentId && s.departmentId !== departmentId) return false;
    return true;
  });
  // for each student, load chain, find attendance blocks with given date (match date component)
  const results = [];
  const { loadChain } = require('../services/chainService');
  for (const s of students) {
    const chain = loadChain('student', s.id);
    if (!chain || !chain.blocks) continue;
    const attBlocks = chain.blocks.filter(b => b.transactions && b.transactions.type === 'attendance');
    for (const b of attBlocks) {
      const bdate = new Date(b.transactions.date).toISOString().slice(0,10);
      if (!date || bdate === date) {
        results.push({ studentId: s.id, name: s.name, rollNo: s.rollNo, block: b });
      }
    }
  }
  return res.json(results);
}

// Get attendance blocks for a specific student (most recent first)
function getAttendanceForStudent(req, res) {
  const { id } = req.params;
  const student = require('../services/entityService').findStudent(id);
  if (!student) return res.status(404).json({ error: 'student not found' });
  const chain = loadChain('student', id);
  if (!chain || !Array.isArray(chain.blocks)) return res.json([]);
  const attBlocks = chain.blocks.filter(b => b.transactions && b.transactions.type === 'attendance');
  // return in reverse chronological order (most recent first)
  const sorted = attBlocks.slice().sort((a,b) => new Date(b.transactions.date) - new Date(a.transactions.date));
  return res.json(sorted.map(b => ({ date: b.transactions.date, status: b.transactions.status, block: b })));
}

module.exports = { markAttendance, getAttendanceAggregation, getAttendanceForStudent };

