const { readEntities, writeEntities } = require('../utils/fileUtil');
const { v4: uuidv4 } = require('uuid');
const { loadChain } = require('./chainService');

function listDepartments() {
  const data = readEntities();
  return data.departments;
}
function createDepartment(name, meta = {}) {
  const data = readEntities();
  const id = uuidv4();
  const dept = { id, name, meta, createdAt: new Date().toISOString() };
  data.departments.push(dept);
  writeEntities(data);
  return dept;
}
function updateDepartment(id, fields) {
  const data = readEntities();
  const idx = data.departments.findIndex(d => d.id === id);
  if (idx === -1) return null;
  // we don't modify historical blocks here; updates will be appended to chain
  const dept = { ...data.departments[idx], ...fields, updatedAt: new Date().toISOString() };
  data.departments[idx] = dept;
  writeEntities(data);
  return dept;
}
function findDepartment(id) {
  const data = readEntities();
  return data.departments.find(d => d.id === id) || null;
}

function listClasses() {
  const data = readEntities();
  return data.classes;
}
function createClass(name, departmentId, meta = {}) {
  const data = readEntities();
  const id = uuidv4();
  const cls = { id, name, departmentId, meta, createdAt: new Date().toISOString() };
  data.classes.push(cls);
  writeEntities(data);
  return cls;
}
function findClass(id) {
  const data = readEntities();
  return data.classes.find(c => c.id === id) || null;
}
function updateClass(id, fields) {
  const data = readEntities();
  const idx = data.classes.findIndex(d => d.id === id);
  if (idx === -1) return null;
  const cls = { ...data.classes[idx], ...fields, updatedAt: new Date().toISOString() };
  data.classes[idx] = cls;
  writeEntities(data);
  return cls;
}

function listStudents() {
  const data = readEntities();
  return data.students;
}
function createStudent(name, rollNo, departmentId, classId, meta = {}) {
  const data = readEntities();
  const id = uuidv4();
  const stu = { id, name, rollNo, departmentId, classId, meta, createdAt: new Date().toISOString() };
  data.students.push(stu);
  writeEntities(data);
  return stu;
}
function findStudent(id) {
  const data = readEntities();
  return data.students.find(s => s.id === id) || null;
}
function updateStudent(id, fields) {
  const data = readEntities();
  const idx = data.students.findIndex(d => d.id === id);
  if (idx === -1) return null;
  const stu = { ...data.students[idx], ...fields, updatedAt: new Date().toISOString() };
  data.students[idx] = stu;
  writeEntities(data);
  return stu;
}
function deleteStudent(id) {
  const data = readEntities();
  data.students = data.students.filter(s => s.id !== id);
  writeEntities(data);
  return true;
}

module.exports = {
  // departments
  listDepartments, createDepartment, updateDepartment, findDepartment,
  // classes
  listClasses, createClass, updateClass, findClass,
  // students
  listStudents, createStudent, findStudent, updateStudent, deleteStudent
};
