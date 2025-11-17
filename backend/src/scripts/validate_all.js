const entityService = require('../services/entityService');
const { loadChain, validateChain } = require('../services/chainService');

function run() {
  const depts = entityService.listDepartments();
  if (!depts || depts.length === 0) {
    console.log('No departments found in entities.json. Try running `npm run seed` first.');
    return;
  }

  for (const d of depts) {
    console.log(`\nDepartment: ${d.name} (${d.id})`);
    const deptChain = loadChain('department', d.id);
    const dv = validateChain(deptChain, null);
    console.log(`  Department chain valid: ${dv.valid}`);
    if (!dv.valid) console.log(`    Reason: ${dv.reason || JSON.stringify(dv)}`);

    const classes = entityService.listClasses().filter(c => c.departmentId === d.id);
    for (const cls of classes) {
      const classChain = loadChain('class', cls.id);
      const expectedPrev = classChain.blocks.length ? classChain.blocks[0].prev_hash : null;
      const matchFound = deptChain.blocks.some(b => b.hash === expectedPrev);
      const cv = validateChain(classChain, expectedPrev);
      console.log(`  Class: ${cls.name} (${cls.id}) valid: ${cv.valid && matchFound}`);
      if (!cv.valid) console.log(`    Reason: ${cv.reason || JSON.stringify(cv)}`);
      if (classChain.blocks.length && !matchFound) console.log('    Genesis prev_hash not found in department chain');

      const students = entityService.listStudents().filter(s => s.classId === cls.id);
      let shown = 0;
      for (const s of students) {
        if (shown >= 5) break; // limit output
        const stuChain = loadChain('student', s.id);
        const expectedPrevStu = stuChain.blocks.length ? stuChain.blocks[0].prev_hash : null;
        const matchFoundStu = classChain.blocks.some(b => b.hash === expectedPrevStu);
        const sv = validateChain(stuChain, expectedPrevStu);
        console.log(`    Student: ${s.name} (${s.id}) valid: ${sv.valid && matchFoundStu}`);
        if (!sv.valid) console.log(`      Reason: ${sv.reason || JSON.stringify(sv)}`);
        if (stuChain.blocks.length && !matchFoundStu) console.log('      Genesis prev_hash not found in class chain');
        shown++;
      }
    }
  }
}

run();
