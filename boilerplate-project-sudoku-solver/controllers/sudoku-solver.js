class SudokuSolver {
  validate(puzzleString) {
    if (!puzzleString) return "Required field missing";

    if (puzzleString.length !== 81) {
      return "Expected puzzle to be 81 characters long";
    }

    if (/[^1-9.]/.test(puzzleString)) {
      return "Invalid characters in puzzle";
    }

    return true;
  }

  checkRowPlacement(puzzleString, row, column, value) {
    const start = row * 9;
    const rowValues = puzzleString.slice(start, start + 9);
    return !rowValues.includes(value);
  }

  checkColPlacement(puzzleString, row, column, value) {
    for (let r = 0; r < 9; r++) {
      if (puzzleString[r * 9 + column] === value) return false;
    }
    return true;
  }

  checkRegionPlacement(puzzleString, row, column, value) {
    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(column / 3) * 3;

    for (let r = startRow; r < startRow + 3; r++) {
      for (let c = startCol; c < startCol + 3; c++) {
        if (puzzleString[r * 9 + c] === value) return false;
      }
    }

    return true;
  }

  checkPlacement(puzzleString, coordinate, value) {
    const validation = this.validate(puzzleString);
    if (validation !== true) return { error: validation };

    const rowLetter = coordinate[0].toUpperCase();
    const colNumber = parseInt(coordinate[1], 10);

    const row = rowLetter.charCodeAt(0) - 65; // A=0
    const col = colNumber - 1;

    const conflicts = [];

    if (!this.checkRowPlacement(puzzleString, row, col, value)) {
      conflicts.push("row");
    }
    if (!this.checkColPlacement(puzzleString, row, col, value)) {
      conflicts.push("column");
    }
    if (!this.checkRegionPlacement(puzzleString, row, col, value)) {
      conflicts.push("region");
    }

    if (conflicts.length === 0) return { valid: true };

    return { valid: false, conflict: conflicts };
  }

  solve(puzzleString) {
    const validation = this.validate(puzzleString);
    if (validation !== true) return { error: validation };

    const hasDuplicates = (arr) => {
      const seen = {};
      for (let val of arr) {
        if (val !== '.' && seen[val]) return true;
        if (val !== '.') seen[val] = true;
      }
      return false;
    };

    for (let row = 0; row < 9; row++) {
      const rowVals = puzzleString.slice(row * 9, row * 9 + 9).split('');
      if (hasDuplicates(rowVals)) {
        return { error: "Puzzle cannot be solved" };
      }
    }

    for (let boxRow = 0; boxRow < 3; boxRow++) {
      for (let boxCol = 0; boxCol < 3; boxCol++) {
        const boxVals = [];
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            const idx = (boxRow * 3 + r) * 9 + (boxCol * 3 + c);
            boxVals.push(puzzleString[idx]);
          }
        }
        if (hasDuplicates(boxVals)) {
          return { error: "Puzzle cannot be solved" };
        }
      }
    }

    let puzzle = puzzleString.split("");

    const solveRecursive = () => {
      let emptyIndex = puzzle.indexOf(".");
      if (emptyIndex === -1) return true;

      const row = Math.floor(emptyIndex / 9);
      const col = emptyIndex % 9;

      for (let value = 1; value <= 9; value++) {
        const v = String(value);

        if (
          this.checkRowPlacement(puzzle.join(""), row, col, v) &&
          this.checkColPlacement(puzzle.join(""), row, col, v) &&
          this.checkRegionPlacement(puzzle.join(""), row, col, v)
        ) {
          puzzle[emptyIndex] = v;

          if (solveRecursive()) return true;
        }
      }

      puzzle[emptyIndex] = ".";
      return false;
    };

    if (!solveRecursive()) {
      return { error: "Puzzle cannot be solved" };
    }

    return { solution: puzzle.join("") };
  }
}
module.exports = SudokuSolver;
