// tests/1_unit-tests.js
const chai = require('chai');
const assert = chai.assert;

const Solver = require('../controllers/sudoku-solver.js');
let solver = new Solver();

const solution =
  '194327586387569421562418937825671349471953268936284175658792413713845692249136857';

let puzzleArr = solution.split('');
const blanks = [0, 4, 10, 20, 30, 40, 50, 70];
blanks.forEach(i => (puzzleArr[i] = '.'));
const puzzle = puzzleArr.join('');

suite('Unit Tests', () => {
  test('Logic handles a valid puzzle string of 81 characters', () => {
    assert.strictEqual(solver.validate(puzzle), true);
  });

  test('Logic handles a puzzle string with invalid characters (not 1-9 or .)', () => {
    const bad = puzzle.slice(0, 5) + 'x' + puzzle.slice(6);
    assert.strictEqual(solver.validate(bad), 'Invalid characters in puzzle');
  });

  test('Logic handles a puzzle string that is not 81 characters in length', () => {
    const shortp = puzzle.slice(0, 80);
    assert.strictEqual(solver.validate(shortp), 'Expected puzzle to be 81 characters long');
  });

  test('Logic handles a valid row placement', () => {
    const idx = blanks[0];
    const row = String.fromCharCode('A'.charCodeAt(0) + Math.floor(idx / 9));
    const col = (idx % 9) + 1;
    const val = solution[idx];
    const ok = solver.checkPlacement(puzzle, row + String(col), val);
    assert.deepEqual(ok, { valid: true });
  });

  test('Logic handles an invalid row placement', () => {
    const coord = 'A1';
    const badVal = solution[1];
    const result = solver.checkPlacement(puzzle, coord, badVal);
    assert.isFalse(result.valid);
    assert.include(result.conflict, 'row');
  });

  test('Logic handles a valid column placement', () => {
    const idx = blanks[1];
    const row = String.fromCharCode('A'.charCodeAt(0) + Math.floor(idx / 9));
    const col = (idx % 9) + 1;
    const val = solution[idx];
    const ok = solver.checkPlacement(puzzle, row + String(col), val);
    assert.deepEqual(ok, { valid: true });
  });

  test('Logic handles an invalid column placement', () => {
    const coord = 'A1';
    const col = 1;
    const otherRowIdx = 9 * 1 + (col - 1); // B1
    const badVal = solution[otherRowIdx];
    const res = solver.checkPlacement(puzzle, coord, badVal);
    assert.isFalse(res.valid);
    assert.include(res.conflict, 'column');
  });

  test('Logic handles a valid region (3x3 grid) placement', () => {
    const idx = blanks[2];
    const row = String.fromCharCode('A'.charCodeAt(0) + Math.floor(idx / 9));
    const col = (idx % 9) + 1;
    const val = solution[idx];
    const ok = solver.checkPlacement(puzzle, row + String(col), val);
    assert.deepEqual(ok, { valid: true });
  });

  test('Logic handles an invalid region (3x3 grid) placement', () => {
    const coord = 'A1';
    const regionalIndex = 2; // A3
    const badVal = solution[regionalIndex];
    const res = solver.checkPlacement(puzzle, coord, badVal);
    assert.isFalse(res.valid);
    assert.include(res.conflict, 'region');
  });

  test('Valid puzzle strings pass the solver', () => {
    const out = solver.solve(puzzle);
    assert.isObject(out);
    assert.property(out, 'solution');
    assert.strictEqual(out.solution, solution);
  });

  test('Invalid puzzle strings fail the solver', () => {
    let badArr = puzzle.split('');
    badArr[0] = '1';
    badArr[1] = '1';
    const bad = badArr.join('');
    const res = solver.solve(bad);
    assert.isObject(res);
    assert.property(res, 'error');
  });

  test('Solver returns the expected solution for an incomplete puzzle', () => {
    const out = solver.solve(puzzle);
    assert.strictEqual(out.solution, solution);
  });
});
