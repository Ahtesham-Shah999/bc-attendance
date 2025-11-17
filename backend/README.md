# Blockchain Attendance Management System (Backend)

This backend implements a hierarchical blockchain-based attendance system:
- Departments → Classes → Students → Attendance records
- Each entity (department/class/student) has its own chain persisted to disk in `src/data/chains`
- Proof-of-Work mining is used; difficulty = 4 (hash prefix `0000`)
- Chains are append-only; updates/deletes append new blocks (soft-delete is also recorded in `entities.json`)

## Quick start

1. Open a terminal and cd into the backend folder:

   cd "c:\Users\Qadri Laptop\OneDrive\Documents\Blockchain-AS3\backend"

2. Install dependencies (if not already installed):

   npm install

3. Seed sample data (optional, can be heavy because it mines many genesis blocks):

   npm run seed

   This will create 2 departments × 5 classes × 35 students (and some demo attendance records). Seeding will mine many genesis blocks and may take a while.

4. Start the server:

   npm start

   The API base is: http://localhost:4000/api

## Useful npm scripts
- `npm start` — runs the server (uses `server.js` which loads `src/index.js`)
- `npm run seed` — execute the seeding script `src/scripts/seed.js` (creates sample departments/classes/students and chains)
- `npm run validate` — run a quick validation report over existing chains (`src/scripts/validate_all.js`)

## Important files and folders
- `src/index.js` — Express app and route registration
- `src/routes` — API routes for departments, classes, students, attendance and validation
- `src/controllers` — request handlers (create/update/delete/attendance/validation)
- `src/services/chainService.js` — load/save chain files, create genesis, append blocks, validate chain
- `src/services/entityService.js` — CRUD helpers for `entities.json`
- `src/utils/cryptoUtil.js` — computeHash and mine (SHA-256, PoW)
- `src/data/entities.json` — entity registry (departments/classes/students)
- `src/data/chains` — per-owner chain JSON files (e.g., `department_<id>.json`)

## Endpoints (high-level)
- Departments: GET/POST/PUT/DELETE at `/api/departments`
- Classes: GET/POST/PUT/DELETE at `/api/classes` (create uses department id)
- Students: GET/POST/PUT/DELETE at `/api/students` (create uses class id)
- Attendance: POST `/api/attendance/:studentId`, GET `/api/attendance` (aggregate), GET `/api/attendance/:studentId`
- Validation: GET `/api/validate/department/:id` — validates department → classes → students chains

## Notes and recommendations
- Mining is synchronous and CPU-bound; seeding with many entities will take time depending on your CPU.
- The server stores chains and entities to disk; back these up before re-seeding if you have important data.
- The repository includes a frontend (`../frontend`) that talks to these endpoints for demo purposes.

## Quick verification
After starting the server (and optionally seeding), run:

  npm run validate

This script prints a short report showing which department/class/student chains passed validation (it limits student output to a few per class for brevity).

If you want a deeper validation, use the API endpoint `GET /api/validate/department/:id`.
