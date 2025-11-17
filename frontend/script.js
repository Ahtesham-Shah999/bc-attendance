const API_URL = "http://localhost:4000/api";

/* ---------------- NAVIGATION ---------------- */
const navButtons = document.querySelectorAll(".nav-btn");
const panels = document.querySelectorAll(".panel");

navButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    navButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    const section = btn.dataset.section;
    panels.forEach(p => p.classList.remove("active"));
    const el = document.getElementById(section);
    if (el) el.classList.add("active");
  });
});

/* ---------------- DEPARTMENTS ---------------- */
const deptList = document.getElementById("deptList");
const deptNameInput = document.getElementById("deptName");
const deptDetail = document.getElementById("deptDetail");
const addDeptBtn = document.getElementById("addDeptBtn");
const refreshDeptBtn = document.getElementById("refreshDeptBtn");

let departments = [];
let selectedDept = null;

async function fetchDepartments() {
  const res = await fetch(`${API_URL}/departments`);
  departments = await res.json();
  populateDeptList();
  populateDeptSelects();
  updateSummary();
}

function populateDeptList() {
  deptList.innerHTML = "";
  // show only non-deleted departments
  departments.filter(d => !d.deleted).forEach(d => {
    const li = document.createElement("li");
    li.textContent = d.name;
    if (selectedDept && selectedDept.id === d.id) li.classList.add("active");
    li.onclick = () => selectDepartment(d);
    deptList.appendChild(li);
  });
}

function selectDepartment(d) {
  selectedDept = d;
  populateDeptList();
  deptDetail.innerHTML = `<pre>${JSON.stringify(d, null, 2)}</pre>`;
  populateClassDeptSelect(d.id);
  populateStudentDeptSelect(d.id);
  // show edit panel
  const edit = document.getElementById('deptEdit');
  if (edit) edit.style.display = 'block';
  const nameEl = document.getElementById('deptNameEdit');
  const headEl = document.getElementById('deptHeadEdit');
  if (nameEl) nameEl.value = d.name || '';
  if (headEl) headEl.value = (d.meta && (d.meta.hod || d.meta.head)) || '';
}

addDeptBtn.addEventListener("click", async () => {
  const name = deptNameInput.value.trim();
  if (!name) return alert("Enter department name");
  const res = await fetch(`${API_URL}/departments`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({name})
  });
  deptNameInput.value = "";
  fetchDepartments();
});

/* ---------------- CLASSES ---------------- */
const classList = document.getElementById("classList");
const classNameInput = document.getElementById("className");
const classDeptSelect = document.getElementById("classDeptSelect");
const classDetail = document.getElementById("classDetail");
const addClassBtn = document.getElementById("addClassBtn");
const refreshClassBtn = document.getElementById("refreshClassBtn");

let classes = [];
let selectedClass = null;

async function fetchClasses() {
  const res = await fetch(`${API_URL}/classes`);
  classes = await res.json();
  populateClassList();
  updateSummary();
}

function populateClassList() {
  classList.innerHTML = "";
  // only show non-deleted classes
  const filtered = (selectedDept ? classes.filter(c => c.departmentId === selectedDept.id) : classes).filter(c => !c.deleted);
  filtered.forEach(c => {
    const li = document.createElement("li");
    li.textContent = c.name;
    if (c.updated) li.textContent += " (Updated)";
    if (selectedClass && selectedClass.id === c.id) li.classList.add("active");
    li.onclick = () => selectClass(c);
    classList.appendChild(li);
  });
}

function selectClass(c) {
  selectedClass = c;
  populateClassList();
  classDetail.innerHTML = `<pre>${JSON.stringify(c, null, 2)}</pre>`;
  populateStudentClassSelect(c.id);
  // show edit
  const edit = document.getElementById('classEdit');
  if (edit) edit.style.display = 'block';
  const nameEl = document.getElementById('classNameEdit');
  const deptEl = document.getElementById('classDeptEdit');
  if (nameEl) nameEl.value = c.name || '';
  if (deptEl) {
    // populate options then set
    deptEl.innerHTML = '';
    departments.filter(d => !d.deleted).forEach(d => { const o = document.createElement('option'); o.value = d.id; o.textContent = d.name; deptEl.appendChild(o); });
    deptEl.value = c.departmentId;
  }
}

function populateDeptSelects() {
  classDeptSelect.innerHTML = "";
  studentDeptSelect.innerHTML = "";
  // only include non-deleted departments in selects
  departments.filter(d => !d.deleted).forEach(d => {
    const opt = document.createElement('option');
    opt.value = d.id;
    opt.textContent = d.name;
    classDeptSelect.appendChild(opt);
    studentDeptSelect.appendChild(opt.cloneNode(true));
  });
  // also populate edit selects if present
  const classDeptEdit = document.getElementById('classDeptEdit');
  const studentDeptEdit = document.getElementById('studentDeptEdit');
  if (classDeptEdit) { classDeptEdit.innerHTML=''; departments.filter(d=>!d.deleted).forEach(d=>{const o=document.createElement('option'); o.value=d.id; o.textContent=d.name; classDeptEdit.appendChild(o);}); }
  if (studentDeptEdit) { studentDeptEdit.innerHTML=''; departments.filter(d=>!d.deleted).forEach(d=>{const o=document.createElement('option'); o.value=d.id; o.textContent=d.name; studentDeptEdit.appendChild(o);}); }
}

function populateClassDeptSelect(deptId) {
  if (classDeptSelect) classDeptSelect.value = deptId;
}

addClassBtn.addEventListener("click", async () => {
  const name = classNameInput.value.trim();
  const deptId = classDeptSelect.value;
  if (!name || !deptId) return alert("Enter class name and select department");
  // backend expects POST /api/classes/:departmentId
  const res = await fetch(`${API_URL}/classes/${encodeURIComponent(deptId)}`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({name, meta:{}})
  });
  classNameInput.value = "";
  fetchClasses();
});

/* ---------------- STUDENTS ---------------- */
const studentList = document.getElementById("studentList");
const studentNameInput = document.getElementById("studentName");
const studentRollInput = document.getElementById("studentRoll");
const studentDeptSelect = document.getElementById("studentDeptSelect");
const studentClassSelect = document.getElementById("studentClassSelect");
const studentDetail = document.getElementById("studentDetail");
const addStudentBtn = document.getElementById("addStudentBtn");
const refreshStudentBtn = document.getElementById("refreshStudentBtn");

let students = [];
let selectedStudent = null;

async function fetchStudents() {
  const res = await fetch(`${API_URL}/students`);
  students = await res.json();
  populateStudentList();
  updateSummary();
}

function populateStudentList() {
  studentList.innerHTML = "";
  // only show non-deleted students
  const filtered = (selectedClass ? students.filter(s => s.classId === selectedClass.id) : students).filter(s => !s.deleted);
  filtered.forEach(s => {
    const li = document.createElement("li");
    li.textContent = s.name;
    if (s.updated) li.textContent += " (Updated)";
    li.onclick = () => selectStudent(s);
    studentList.appendChild(li);
  });
}

function selectStudent(s) {
  selectedStudent = s;
  // show student details and latest attendance status
  studentDetail.innerHTML = `<div><strong>${s.name}</strong></div><pre>${JSON.stringify(s, null, 2)}</pre>`;
  // fetch attendance blocks and show latest status
  fetchAttendance(s.id).then(att => {
    if (att && att.length) {
      const latest = att[0];
      const statusLine = document.createElement('div');
      statusLine.innerHTML = `<strong>Latest status:</strong> ${latest.status} <small>(${new Date(latest.date).toLocaleString()})</small>`;
      studentDetail.prepend(statusLine);
    } else {
      const statusLine = document.createElement('div');
      statusLine.innerHTML = `<strong>Latest status:</strong> N/A`;
      studentDetail.prepend(statusLine);
    }
  }).catch(err => console.warn('fetchAttendance error', err));
  fetchStudentChain(s.id);
  // show edit
  const edit = document.getElementById('studentEdit');
  if (edit) edit.style.display = 'block';
  const nameEl = document.getElementById('studentNameEdit');
  const rollEl = document.getElementById('studentRollEdit');
  const deptEl = document.getElementById('studentDeptEdit');
  const classEl = document.getElementById('studentClassEdit');
  if (nameEl) nameEl.value = s.name || '';
  if (rollEl) rollEl.value = s.rollNo || '';
  if (deptEl) {
    deptEl.innerHTML = '';
    departments.filter(d => !d.deleted).forEach(d => { const o = document.createElement('option'); o.value = d.id; o.textContent = d.name; deptEl.appendChild(o); });
    deptEl.value = s.departmentId;
  }
  if (classEl) {
    classEl.innerHTML = '';
    classes.filter(c => c.departmentId === s.departmentId && !c.deleted).forEach(c => { const o = document.createElement('option'); o.value = c.id; o.textContent = c.name; classEl.appendChild(o); });
    classEl.value = s.classId;
  }
}

function populateStudentDeptSelect(deptId) {
  if (studentDeptSelect) studentDeptSelect.value = deptId;
  populateStudentClassSelectByDept(deptId);
}

function populateStudentClassSelectByDept(deptId) {
  studentClassSelect.innerHTML = "";
  classes.filter(c => c.departmentId === deptId && !c.deleted).forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.name;
    studentClassSelect.appendChild(opt);
  });
}

function populateStudentClassSelect(classId) {
  if (studentClassSelect) studentClassSelect.value = classId;
}

// when department select changes while creating a student, filter classes
if (studentDeptSelect) {
  studentDeptSelect.addEventListener('change', (e) => {
    const deptId = e.target.value;
    populateStudentClassSelectByDept(deptId);
  });
}

// when department changes in student edit panel, update class edit select
const studentDeptEditEl = document.getElementById('studentDeptEdit');
if (studentDeptEditEl) {
  studentDeptEditEl.addEventListener('change', () => {
    const deptId = studentDeptEditEl.value;
    const classEl = document.getElementById('studentClassEdit');
    if (!classEl) return;
    classEl.innerHTML = '';
    classes.filter(c => c.departmentId === deptId && !c.deleted).forEach(c => {
      const o = document.createElement('option'); o.value = c.id; o.textContent = c.name; classEl.appendChild(o);
    });
  });
}

/* Add student */
addStudentBtn.addEventListener("click", async () => {
  const name = studentNameInput.value.trim();
  const roll = studentRollInput.value.trim();
  const deptId = studentDeptSelect.value;
  const classId = studentClassSelect.value;
  if (!name || !roll || !deptId || !classId) return alert("Fill all fields");
  // backend expects POST /api/students/:classId
  const res = await fetch(`${API_URL}/students/${encodeURIComponent(classId)}`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({name, rollNo: roll, departmentId: deptId, meta:{}})
  });
  studentNameInput.value = "";
  studentRollInput.value = "";
  fetchStudents();
});

/* ---------------- ATTENDANCE ---------------- */
const attStudentSelect = document.getElementById("attStudentSelect");
const attStatus = document.getElementById("attStatus");
const markAttBtn = document.getElementById("markAttBtn");
const attendanceList = document.getElementById("attendanceList");

function populateAttendanceStudentSelect() {
  attStudentSelect.innerHTML = "";
  // only non-deleted students
  students.filter(s => !s.deleted).forEach(s => {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.name;
    attStudentSelect.appendChild(opt);
  });
}

markAttBtn.addEventListener("click", async () => {
  const studentId = attStudentSelect.value;
  const status = attStatus.value;
  const res = await fetch(`${API_URL}/attendance/${studentId}`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({status})
  });
  const data = await res.json();
  alert("Attendance marked!");
  fetchAttendance(studentId);
});

async function fetchAttendance(studentId) {
  // GET per-student attendance blocks (most recent first)
  const res = await fetch(`${API_URL}/attendance/${encodeURIComponent(studentId)}`);
  const attendance = await res.json();
  attendanceList.innerHTML = "";
  attendance.forEach(a => {
    const li = document.createElement("li");
    li.textContent = `${new Date(a.date).toLocaleString()} → ${a.status}`;
    attendanceList.appendChild(li);
  });
  return attendance;
}

/* ---------------- BLOCKCHAIN CHAIN VIEW ---------------- */
const chainView = document.getElementById("chainView");

async function fetchStudentChain(studentId) {
  const res = await fetch(`${API_URL}/students/${studentId}/chain`);
  const chain = await res.json();
  chainView.textContent = JSON.stringify(chain, null, 2);
}

/* ---------------- TREE VIEW ---------------- */
function renderTree() {
  const tree = document.getElementById("deptTree");
  tree.innerHTML = "";
  // only show non-deleted departments/classes/students
  departments.filter(d => !d.deleted).forEach(d => {
    const deptLi = document.createElement("li");
    deptLi.textContent = d.name;
    const classUl = document.createElement("ul");
    classes.filter(c => c.departmentId === d.id && !c.deleted).forEach(c => {
      const classLi = document.createElement("li");
      classLi.textContent = c.name + (c.updated ? " (Updated)" : "");
      const studentUl = document.createElement("ul");
      students.filter(s => s.classId === c.id && !s.deleted).forEach(s => {
        const studentLi = document.createElement("li");
        studentLi.textContent = s.name + (s.updated ? " (Updated)" : "");
        studentUl.appendChild(studentLi);
      });
      classLi.appendChild(studentUl);
      classUl.appendChild(classLi);
    });
    deptLi.appendChild(classUl);
    tree.appendChild(deptLi);
  });
}

/* ---------------- SUMMARY ---------------- */
function updateSummary() {
  document.getElementById("summary-depts").textContent = `Depts: ${departments.filter(d => !d.deleted).length}`;
  document.getElementById("summary-classes").textContent = `Classes: ${classes.filter(c => !c.deleted).length}`;
  document.getElementById("summary-students").textContent = `Students: ${students.filter(s => !s.deleted).length}`;
}

/* ---------------- EDIT / DELETE HANDLERS ---------------- */
const updateDeptBtn = document.getElementById('updateDeptBtn');
const deleteDeptBtn = document.getElementById('deleteDeptBtn');
if (updateDeptBtn) {
  updateDeptBtn.addEventListener('click', async () => {
    if (!selectedDept) return alert('Select department first');
    const name = document.getElementById('deptNameEdit').value.trim();
    const head = document.getElementById('deptHeadEdit').value.trim();
    const body = {};
    if (name) body.name = name;
    if (head) body.meta = {hod: head};
    const res = await fetch(`${API_URL}/departments/${encodeURIComponent(selectedDept.id)}`, {
      method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body)
    });
    if (!res.ok) return alert('Update failed: ' + await res.text());
    await fetchDepartments();
    alert('Department updated');
  });
}
if (deleteDeptBtn) {
  deleteDeptBtn.addEventListener('click', async () => {
    if (!selectedDept) return alert('Select department first');
    if (!confirm('Delete department? This will append a deleted block.')) return;
    const res = await fetch(`${API_URL}/departments/${encodeURIComponent(selectedDept.id)}`, { method: 'DELETE' });
    if (!res.ok) return alert('Delete failed: ' + await res.text());
    selectedDept = null;
    const edit = document.getElementById('deptEdit'); if (edit) edit.style.display='none';
    await fetchDepartments(); await fetchClasses(); await fetchStudents(); renderTree();
    alert('Department delete block appended');
  });
}

const updateClassBtn = document.getElementById('updateClassBtn');
const deleteClassBtn = document.getElementById('deleteClassBtn');
if (updateClassBtn) {
  updateClassBtn.addEventListener('click', async () => {
    if (!selectedClass) return alert('Select class first');
    const name = document.getElementById('classNameEdit').value.trim();
    const deptId = document.getElementById('classDeptEdit').value;
    const body = {};
    if (name) body.name = name;
    if (deptId) body.departmentId = deptId;
    const res = await fetch(`${API_URL}/classes/${encodeURIComponent(selectedClass.id)}`, { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) });
    if (!res.ok) return alert('Update failed: ' + await res.text());
    await fetchClasses(); renderTree(); alert('Class updated');
  });
}
if (deleteClassBtn) {
  deleteClassBtn.addEventListener('click', async () => {
    if (!selectedClass) return alert('Select class first');
    if (!confirm('Delete class?')) return;
    const res = await fetch(`${API_URL}/classes/${encodeURIComponent(selectedClass.id)}`, { method: 'DELETE' });
    if (!res.ok) return alert('Delete failed: ' + await res.text());
    selectedClass = null; const edit = document.getElementById('classEdit'); if (edit) edit.style.display='none';
    await fetchClasses(); await fetchStudents(); renderTree(); alert('Class delete block appended');
  });
}

const updateStudentBtn = document.getElementById('updateStudentBtn');
const deleteStudentBtn = document.getElementById('deleteStudentBtn');
if (updateStudentBtn) {
  updateStudentBtn.addEventListener('click', async () => {
    if (!selectedStudent) return alert('Select student first');
    const name = document.getElementById('studentNameEdit').value.trim();
    const roll = document.getElementById('studentRollEdit').value.trim();
    const deptId = document.getElementById('studentDeptEdit').value;
    const classId = document.getElementById('studentClassEdit').value;
    const body = {};
    if (name) body.name = name;
    if (roll) body.rollNo = roll;
    if (deptId) body.departmentId = deptId;
    if (classId) body.classId = classId;
    const res = await fetch(`${API_URL}/students/${encodeURIComponent(selectedStudent.id)}`, { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body)});
    if (!res.ok) return alert('Update failed: ' + await res.text());
    await fetchStudents(); renderTree(); alert('Student updated');
  });
}
if (deleteStudentBtn) {
  deleteStudentBtn.addEventListener('click', async () => {
    if (!selectedStudent) return alert('Select student first');
    if (!confirm('Delete student?')) return;
    const res = await fetch(`${API_URL}/students/${encodeURIComponent(selectedStudent.id)}`, { method: 'DELETE' });
    if (!res.ok) return alert('Delete failed: ' + await res.text());
    selectedStudent = null; const edit = document.getElementById('studentEdit'); if (edit) edit.style.display='none';
    await fetchStudents(); renderTree(); alert('Student delete block appended');
  });
}

/* ---------------- INITIAL LOAD ---------------- */
async function init() {
  await fetchDepartments();
  await fetchClasses();
  await fetchStudents();
  populateAttendanceStudentSelect();
  renderTree();
}

init();
