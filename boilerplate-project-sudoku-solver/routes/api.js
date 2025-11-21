// routes/api.js
'use strict';

const SudokuSolver = require('../controllers/sudoku-solver.js');
const solver = new SudokuSolver();

module.exports = function(app) {

  // ------------------- POST /api/solve -------------------
  app.post('/api/solve', (req, res) => {
    const puzzle = req.body.puzzle;

    // FCC considera "missing" cuando puzzle es undefined o ""
    if (!puzzle) {
      return res.json({ error: 'Required field missing' });
    }

    const result = solver.solve(puzzle);

    if (result.error) {
      return res.json({ error: result.error });
    }

    return res.json({ solution: result.solution });
  });

  // ------------------- POST /api/check -------------------
  app.post('/api/check', (req, res) => {
    const { puzzle, coordinate, value } = req.body;

    // Campos requeridos (FCC: missing = undefined o "")
    if (!puzzle || !coordinate || !value) {
      return res.json({ error: 'Required field(s) missing' });
    }

    // Validar puzzle
    const v = solver.validate(puzzle);
    if (v !== true) {
      return res.json({ error: v });
    }

    // Validar coordenada
    if (!/^[A-I][1-9]$/.test(String(coordinate))) {
      return res.json({ error: 'Invalid coordinate' });
    }

    // Validar valor
    if (!/^[1-9]$/.test(String(value))) {
      return res.json({ error: 'Invalid value' });
    }

    // Check if value is already placed at this coordinate
    const rowLetter = coordinate[0].toUpperCase();
    const colNumber = parseInt(coordinate[1], 10);
    const row = rowLetter.charCodeAt(0) - 65; // A=0
    const col = colNumber - 1;
    const index = row * 9 + col;

    if (puzzle[index] === value) {
      return res.json({ valid: true });
    }

    // Comprobar colocación
    const result = solver.checkPlacement(puzzle, coordinate, value);

    if (result.error) return res.json({ error: result.error });
    if (result.valid) return res.json({ valid: true });

    return res.json({ valid: false, conflict: result.conflict });
  });
};
