const entityService = require('../services/entityService');
const { loadChain, validateChain } = require('../services/chainService');

function validateDepartmentCascade(req, res) {
  const { id } = req.params;
  const dept = entityService.findDepartment(id);
  if (!dept) return res.status(404).json({ error: 'department not found' });

  const report = { departmentId: id, department: null, classes: [], students: [] };

  // Validate department chain
  const deptChain = loadChain('department', id);
  const deptValidation = validateChain(deptChain, null); // no parent
  report.department = { valid: deptValidation.valid, detail: deptValidation };

  // Validate classes under this department
  const classes = entityService.listClasses().filter(c => c.departmentId === id);
  for (const cls of classes) {
    const classChain = loadChain('class', cls.id);
    // Genesis prev_hash must equal some block hash from department chain at time of creation
    // We store expected genesis prev_hash in first block of classChain; just validate genesis prev_hash equals some block.hash in department chain
    const deptBlocks = deptChain.blocks || [];
    const expectedPrev = classChain.blocks.length ? classChain.blocks[0].prev_hash : null;
    const matchFound = deptBlocks.some(b => b.hash === expectedPrev);
    const classValidation = validateChain(classChain, expectedPrev);
    report.classes.push({ classId: cls.id, valid: classValidation.valid && matchFound, detail: classValidation, genesisPrevMatched: matchFound });
    // Validate students in this class
    const students = entityService.listStudents().filter(s => s.classId === cls.id);
    for (const stu of students) {
      const stuChain = loadChain('student', stu.id);
      const expectedPrevStu = stuChain.blocks.length ? stuChain.blocks[0].prev_hash : null;
      const classBlocks = classChain.blocks || [];
      const matchFoundStu = classBlocks.some(b => b.hash === expectedPrevStu);
      const stuValidation = validateChain(stuChain, expectedPrevStu);
      report.students.push({ studentId: stu.id, classId: cls.id, valid: stuValidation.valid && matchFoundStu, detail: stuValidation, genesisPrevMatched: matchFoundStu });
    }
  }
  return res.json(report);
}

module.exports = { validateDepartmentCascade };
