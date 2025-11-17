const entityService = require('../services/entityService');
const { createGenesis, appendBlock } = require('../services/chainService');

async function seed() {
  // Clear existing entities file and chains folder by re-initializing
  const { writeEntities, ensureDataDir } = require('../utils/fileUtil');
  const fs = require('fs');
  const path = require('path');
  const base = path.resolve(__dirname, '..', 'data');
  ensureDataDir();
  writeEntities({ departments: [], classes: [], students: [] });

  // Delete existing chain files
  const chainsDir = path.join(base, 'chains');
  fs.readdirSync(chainsDir).forEach(f => fs.unlinkSync(path.join(chainsDir, f)));

  const depts = [
    { name: 'School of Computing' },
    { name: 'School of Software Engineering' }
  ];

  for (const d of depts) {
    const dept = entityService.createDepartment(d.name);
    const tx = { type: 'department_create', deptId: dept.id, name: dept.name, timestamp: new Date().toISOString() };
    createGenesis('department', dept.id, tx, '0');

    // 5 classes per department
    for (let ci = 1; ci <= 5; ci++) {
      const cls = entityService.createClass(`Class_${ci}`, dept.id);
      // get latest dept hash
      const { loadChain } = require('../services/chainService');
      const deptChain = loadChain('department', dept.id);
      const prevHash = deptChain.latestHash() || '0';
      const txc = { type: 'class_create', classId: cls.id, name: cls.name, departmentId: dept.id, timestamp: new Date().toISOString() };
      createGenesis('class', cls.id, txc, prevHash);

      // 35 students per class
      for (let si = 1; si <= 35; si++) {
        const stu = entityService.createStudent(`Student_${ci}_${si}`, `R-${ci}-${si}`, dept.id, cls.id);
        const classChain = loadChain('class', cls.id);
        const prevClassHash = classChain.latestHash() || '0';
        const txs = { type: 'student_create', studentId: stu.id, name: stu.name, rollNo: stu.rollNo, departmentId: dept.id, classId: cls.id, timestamp: new Date().toISOString() };
        createGenesis('student', stu.id, txs, prevClassHash);

        // Optionally create one attendance record for some students for demo
        if (si % 10 === 0) {
          appendBlock('student', stu.id, { type: 'attendance', studentId: stu.id, studentName: stu.name, rollNo: stu.rollNo, departmentId: dept.id, classId: cls.id, status: 'Present', date: new Date().toISOString() });
        }
      }
    }
  }
  console.log('Seeding complete');
}
seed();
