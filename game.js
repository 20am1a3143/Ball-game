class BallPuzzleGame {
    constructor() {
        this.currentLevel = 1;
        this.moveCount = 0;
        this.bestMoves = {};
        this.gameState = [];
        this.moveHistory = [];
        this.levels = this.generateLevels();
        
        this.initializeGame();
        this.setupEventListeners();
        this.loadGame();
    }

    // Game cell types
    static CELL_TYPES = {
        EMPTY: 0,
        WALL: 1,
        BALL: 2,
        HOLE: 3,
        ICE: 4,
        TELEPORTER: 5,
        SWITCH: 6,
        MOVABLE_BLOCK: 7
    };

    initializeGame() {
        this.loadLevel(this.currentLevel);
        this.updateUI();
        this.createLevelSelector();
    }

    generateLevels() {
        const levels = [];
        
        // Generate levels on-demand instead of all at once
        // This will make the game load much faster
        return levels;
    }

    generateLevel(levelNum) {
        // Check for pre-designed challenging levels first
        const preDesignedLevel = this.getPreDesignedLevel(levelNum);
        if (preDesignedLevel) {
            return preDesignedLevel;
        }
        
        // Progressive difficulty scaling based on specified ranges
        let gridSize;
        if (levelNum <= 10) {
            // Levels 1-10: 2x2 to 3x3 grids
            gridSize = Math.min(3, 2 + Math.floor((levelNum - 1) / 5));
        } else if (levelNum <= 50) {
            // Levels 11-50: 4x4 to 6x6
            gridSize = Math.min(6, 4 + Math.floor((levelNum - 11) / 10));
        } else if (levelNum <= 200) {
            // Levels 51-200: 7x7 to 10x10
            gridSize = Math.min(10, 7 + Math.floor((levelNum - 51) / 50));
        } else {
            // Levels 201-500: 11x11 to 15x15
            gridSize = Math.min(15, 11 + Math.floor((levelNum - 201) / 100));
        }
        
        const rows = gridSize;
        const cols = gridSize;
        
        // Initialize empty grid
        const grid = Array(rows).fill().map(() => Array(cols).fill(0));
        
        // Create challenging puzzle layout
        this.createChallengingPuzzle(grid, levelNum, rows, cols);
        
        return {
            grid: grid,
            ballPos: this.findBallPosition(grid),
            holePos: this.findHolePosition(grid),
            level: levelNum,
            rows: rows,
            cols: cols
        };
    }

    getPreDesignedLevel(levelNum) {
        const preDesignedLevels = {
            1: {
                grid: [
                    [2, 0],
                    [1, 3]
                ],
                ballPos: { row: 0, col: 0 },
                holePos: { row: 1, col: 1 },
                level: 1,
                rows: 2,
                cols: 2
            },
            2: {
                grid: [
                    [2, 1, 0],
                    [0, 0, 0],
                    [0, 1, 3]
                ],
                ballPos: { row: 0, col: 0 },
                holePos: { row: 2, col: 2 },
                level: 2,
                rows: 3,
                cols: 3
            },
            3: {
                grid: [
                    [2, 1, 0],
                    [0, 0, 1],
                    [0, 0, 3]
                ],
                ballPos: { row: 0, col: 0 },
                holePos: { row: 2, col: 2 },
                level: 3,
                rows: 3,
                cols: 3
            },
            4: {
                grid: [
                    [2, 0, 0],
                    [1, 1, 0],
                    [0, 0, 3]
                ],
                ballPos: { row: 0, col: 0 },
                holePos: { row: 2, col: 2 },
                level: 4,
                rows: 3,
                cols: 3
            },
            5: {
                grid: [
                    [2, 1, 0],
                    [0, 0, 1],
                    [1, 0, 3]
                ],
                ballPos: { row: 0, col: 0 },
                holePos: { row: 2, col: 2 },
                level: 5,
                rows: 3,
                cols: 3
            }
        };
        
        return preDesignedLevels[levelNum] || null;
    }

    createChallengingPuzzle(grid, levelNum, rows, cols) {
        // Place ball and hole strategically
        const ballPos = this.getStrategicPosition(rows, cols, 'ball');
        const holePos = this.getStrategicPosition(rows, cols, 'hole', [ballPos]);
        
        grid[ballPos.row][ballPos.col] = BallPuzzleGame.CELL_TYPES.BALL;
        grid[holePos.row][holePos.col] = BallPuzzleGame.CELL_TYPES.HOLE;
        
        // Create maze-like structure with strategic walls
        this.createMazeStructure(grid, levelNum, rows, cols, ballPos, holePos);
        
        // Add special elements strategically
        if (levelNum > 10) {
            this.addStrategicIceCells(grid, levelNum, rows, cols);
        }
        
        if (levelNum > 25) {
            this.addStrategicTeleporters(grid, levelNum, rows, cols);
        }
        
        if (levelNum > 50) {
            this.addStrategicSwitches(grid, levelNum, rows, cols);
        }
        
        if (levelNum > 75) {
            this.addStrategicMovableBlocks(grid, levelNum, rows, cols);
        }
    }

    getStrategicPosition(rows, cols, type, exclude = []) {
        let pos;
        do {
            if (type === 'ball') {
                // Ball starts in corners or edges for challenge
                const corners = [
                    { row: 0, col: 0 },
                    { row: 0, col: cols - 1 },
                    { row: rows - 1, col: 0 },
                    { row: rows - 1, col: cols - 1 }
                ];
                pos = corners[Math.floor(Math.random() * corners.length)];
            } else {
                // Hole in opposite area for challenge
                pos = {
                    row: Math.floor(Math.random() * rows),
                    col: Math.floor(Math.random() * cols)
                };
            }
        } while (exclude.some(p => p.row === pos.row && p.col === pos.col));
        return pos;
    }

    createMazeStructure(grid, levelNum, rows, cols, ballPos, holePos) {
        // Create strategic walls that require planning
        const wallDensity = Math.min(0.3, 0.1 + (levelNum / 200));
        const totalWalls = Math.floor(rows * cols * wallDensity);
        
        // Create maze-like patterns (simplified for speed)
        for (let i = 0; i < totalWalls; i++) {
            const pos = this.getRandomPosition(rows, cols);
            if (grid[pos.row][pos.col] === BallPuzzleGame.CELL_TYPES.EMPTY) {
                grid[pos.row][pos.col] = BallPuzzleGame.CELL_TYPES.WALL;
            }
        }
        
        // Simplified path checking for speed
        if (levelNum > 50) {
            this.ensurePathExists(grid, ballPos, holePos);
        }
    }

    ensurePathExists(grid, ballPos, holePos) {
        // Simple pathfinding to ensure solvability
        // This is a basic implementation - in a real game you'd want more sophisticated pathfinding
        const path = this.findPath(grid, ballPos, holePos);
        if (!path) {
            // Remove some walls to create a path
            this.createPath(grid, ballPos, holePos);
        }
    }

    findPath(grid, start, end) {
        // Simple BFS pathfinding
        const queue = [{ pos: start, path: [start] }];
        const visited = new Set();
        
        while (queue.length > 0) {
            const { pos, path } = queue.shift();
            const key = `${pos.row},${pos.col}`;
            
            if (visited.has(key)) continue;
            visited.add(key);
            
            if (pos.row === end.row && pos.col === end.col) {
                return path;
            }
            
            const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
            for (const [dRow, dCol] of directions) {
                const newRow = pos.row + dRow;
                const newCol = pos.col + dCol;
                
                if (this.isValidPosition(newRow, newCol) && 
                    grid[newRow][newCol] === BallPuzzleGame.CELL_TYPES.EMPTY) {
                    queue.push({
                        pos: { row: newRow, col: newCol },
                        path: [...path, { row: newRow, col: newCol }]
                    });
                }
            }
        }
        return null;
    }

    createPath(grid, start, end) {
        // Create a simple path by removing walls
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        let current = { ...start };
        
        while (current.row !== end.row || current.col !== end.col) {
            const [dRow, dCol] = directions[Math.floor(Math.random() * directions.length)];
            const newRow = current.row + dRow;
            const newCol = current.col + dCol;
            
            if (this.isValidPosition(newRow, newCol)) {
                grid[newRow][newCol] = BallPuzzleGame.CELL_TYPES.EMPTY;
                current = { row: newRow, col: newCol };
            }
        }
    }

    addStrategicIceCells(grid, levelNum, rows, cols) {
        const iceCount = Math.min(Math.floor(rows * cols * 0.15), Math.floor(levelNum / 15));
        
        for (let i = 0; i < iceCount; i++) {
            const pos = this.getRandomPosition(rows, cols);
            if (grid[pos.row][pos.col] === BallPuzzleGame.CELL_TYPES.EMPTY) {
                grid[pos.row][pos.col] = BallPuzzleGame.CELL_TYPES.ICE;
            }
        }
    }

    addStrategicTeleporters(grid, levelNum, rows, cols) {
        const teleporterCount = Math.min(3, Math.floor(levelNum / 20));
        
        for (let i = 0; i < teleporterCount; i++) {
            const pos = this.getRandomPosition(rows, cols);
            if (grid[pos.row][pos.col] === BallPuzzleGame.CELL_TYPES.EMPTY) {
                grid[pos.row][pos.col] = BallPuzzleGame.CELL_TYPES.TELEPORTER;
            }
        }
    }

    addStrategicSwitches(grid, levelNum, rows, cols) {
        const switchCount = Math.min(2, Math.floor(levelNum / 25));
        
        for (let i = 0; i < switchCount; i++) {
            const pos = this.getRandomPosition(rows, cols);
            if (grid[pos.row][pos.col] === BallPuzzleGame.CELL_TYPES.EMPTY) {
                grid[pos.row][pos.col] = BallPuzzleGame.CELL_TYPES.SWITCH;
            }
        }
    }

    addStrategicMovableBlocks(grid, levelNum, rows, cols) {
        const blockCount = Math.min(2, Math.floor(levelNum / 30));
        
        for (let i = 0; i < blockCount; i++) {
            const pos = this.getRandomPosition(rows, cols);
            if (grid[pos.row][pos.col] === BallPuzzleGame.CELL_TYPES.EMPTY) {
                grid[pos.row][pos.col] = BallPuzzleGame.CELL_TYPES.MOVABLE_BLOCK;
            }
        }
    }

    findBallPosition(grid) {
        for (let row = 0; row < grid.length; row++) {
            for (let col = 0; col < grid[0].length; col++) {
                if (grid[row][col] === BallPuzzleGame.CELL_TYPES.BALL) {
                    return { row, col };
                }
            }
        }
        return { row: 0, col: 0 };
    }

    findHolePosition(grid) {
        for (let row = 0; row < grid.length; row++) {
            for (let col = 0; col < grid[0].length; col++) {
                if (grid[row][col] === BallPuzzleGame.CELL_TYPES.HOLE) {
                    return { row, col };
                }
            }
        }
        return { row: 0, col: 0 };
    }

    getRandomPosition(rows, cols, exclude = []) {
        let pos;
        do {
            pos = {
                row: Math.floor(Math.random() * rows),
                col: Math.floor(Math.random() * cols)
            };
        } while (exclude.some(p => p.row === pos.row && p.col === pos.col));
        return pos;
    }

    addRandomWalls(grid, count) {
        const rows = grid.length;
        const cols = grid[0].length;
        let added = 0;
        
        while (added < count) {
            const pos = this.getRandomPosition(rows, cols);
            if (grid[pos.row][pos.col] === BallPuzzleGame.CELL_TYPES.EMPTY) {
                grid[pos.row][pos.col] = BallPuzzleGame.CELL_TYPES.WALL;
                added++;
            }
        }
    }

    addIceCells(grid, count) {
        const rows = grid.length;
        const cols = grid[0].length;
        let added = 0;
        
        while (added < count) {
            const pos = this.getRandomPosition(rows, cols);
            if (grid[pos.row][pos.col] === BallPuzzleGame.CELL_TYPES.EMPTY) {
                grid[pos.row][pos.col] = BallPuzzleGame.CELL_TYPES.ICE;
                added++;
            }
        }
    }

    addTeleporters(grid, count) {
        const rows = grid.length;
        const cols = grid[0].length;
        let added = 0;
        
        while (added < count) {
            const pos = this.getRandomPosition(rows, cols);
            if (grid[pos.row][pos.col] === BallPuzzleGame.CELL_TYPES.EMPTY) {
                grid[pos.row][pos.col] = BallPuzzleGame.CELL_TYPES.TELEPORTER;
                added++;
            }
        }
    }

    addSwitches(grid, count) {
        const rows = grid.length;
        const cols = grid[0].length;
        let added = 0;
        
        while (added < count) {
            const pos = this.getRandomPosition(rows, cols);
            if (grid[pos.row][pos.col] === BallPuzzleGame.CELL_TYPES.EMPTY) {
                grid[pos.row][pos.col] = BallPuzzleGame.CELL_TYPES.SWITCH;
                added++;
            }
        }
    }

    addMovableBlocks(grid, count) {
        const rows = grid.length;
        const cols = grid[0].length;
        let added = 0;
        
        while (added < count) {
            const pos = this.getRandomPosition(rows, cols);
            if (grid[pos.row][pos.col] === BallPuzzleGame.CELL_TYPES.EMPTY) {
                grid[pos.row][pos.col] = BallPuzzleGame.CELL_TYPES.MOVABLE_BLOCK;
                added++;
            }
        }
    }

    loadLevel(levelNum) {
        this.currentLevel = levelNum;
        this.moveCount = 0;
        this.moveHistory = [];
        
        // Generate level on-demand
        const level = this.generateLevel(levelNum);
        this.gameState = level.grid.map(row => [...row]);
        this.ballPos = { ...level.ballPos };
        this.holePos = { ...level.holePos };
        
        this.renderBoard();
        this.updateUI();
    }

    renderBoard() {
        const board = document.getElementById('game-board');
        
        // Use current game state instead of regenerating level
        const rows = this.gameState.length;
        const cols = this.gameState[0].length;
        
        board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        board.innerHTML = '';
        
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                const cellType = this.gameState[row][col];
                this.setCellAppearance(cell, cellType);
                
                cell.addEventListener('click', () => this.handleCellClick(row, col));
                board.appendChild(cell);
            }
        }
    }

    setCellAppearance(cell, cellType) {
        const icons = {
            [BallPuzzleGame.CELL_TYPES.EMPTY]: '',
            [BallPuzzleGame.CELL_TYPES.WALL]: '🧱',
            [BallPuzzleGame.CELL_TYPES.BALL]: '⚽',
            [BallPuzzleGame.CELL_TYPES.HOLE]: '🕳️',
            [BallPuzzleGame.CELL_TYPES.ICE]: '🧊',
            [BallPuzzleGame.CELL_TYPES.TELEPORTER]: '🌀',
            [BallPuzzleGame.CELL_TYPES.SWITCH]: '🔘',
            [BallPuzzleGame.CELL_TYPES.MOVABLE_BLOCK]: '📦'
        };
        
        cell.textContent = icons[cellType] || '';
        cell.className = `cell ${this.getCellClass(cellType)}`;
    }

    getCellClass(cellType) {
        const classes = {
            [BallPuzzleGame.CELL_TYPES.EMPTY]: 'empty',
            [BallPuzzleGame.CELL_TYPES.WALL]: 'wall',
            [BallPuzzleGame.CELL_TYPES.BALL]: 'ball',
            [BallPuzzleGame.CELL_TYPES.HOLE]: 'hole',
            [BallPuzzleGame.CELL_TYPES.ICE]: 'ice',
            [BallPuzzleGame.CELL_TYPES.TELEPORTER]: 'teleporter',
            [BallPuzzleGame.CELL_TYPES.SWITCH]: 'switch',
            [BallPuzzleGame.CELL_TYPES.MOVABLE_BLOCK]: 'movable-block'
        };
        return classes[cellType] || 'empty';
    }

    handleCellClick(row, col) {
        const cellType = this.gameState[row][col];
        
        if (cellType === BallPuzzleGame.CELL_TYPES.BALL) {
            // Ball clicked - check for valid moves
            this.showValidMoves(row, col);
        } else if (cellType === BallPuzzleGame.CELL_TYPES.MOVABLE_BLOCK) {
            // Movable block clicked - try to move it
            this.handleMovableBlockClick(row, col);
        } else if (this.isValidMove(row, col)) {
            // Valid move clicked
            this.moveBall(row, col);
        }
    }

    showValidMoves(ballRow, ballCol) {
        // Clear previous highlights
        document.querySelectorAll('.cell').forEach(cell => {
            cell.style.boxShadow = '';
        });
        
        // Show valid moves - ball slides until hitting obstacle
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        directions.forEach(([dRow, dCol]) => {
            let newRow = ballRow + dRow;
            let newCol = ballCol + dCol;
            let slidePath = [];
            
            // Find the complete slide path
            while (this.isValidPosition(newRow, newCol) && 
                   this.gameState[newRow][newCol] === BallPuzzleGame.CELL_TYPES.EMPTY) {
                slidePath.push({ row: newRow, col: newCol });
                newRow += dRow;
                newCol += dCol;
            }
            
            // Highlight the final valid position
            if (slidePath.length > 0) {
                const finalPos = slidePath[slidePath.length - 1];
                const cell = document.querySelector(`[data-row="${finalPos.row}"][data-col="${finalPos.col}"]`);
                if (cell) {
                    cell.style.boxShadow = '0 0 10px rgba(66, 153, 225, 0.8)';
                }
            }
        });
    }

    isValidMove(row, col) {
        // Check if this is a valid move from current ball position
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        
        return directions.some(([dRow, dCol]) => {
            let checkRow = row - dRow;
            let checkCol = col - dCol;
            
            // Check if this position is reachable by sliding from ball position
            while (this.isValidPosition(checkRow, checkCol) && 
                   this.gameState[checkRow][checkCol] === BallPuzzleGame.CELL_TYPES.EMPTY) {
                checkRow -= dRow;
                checkCol -= dCol;
            }
            
            // Must end at ball position
            return this.isValidPosition(checkRow, checkCol) && 
                   this.gameState[checkRow][checkCol] === BallPuzzleGame.CELL_TYPES.BALL;
        });
    }

    moveBall(targetRow, targetCol) {
        // Save current state for undo
        this.moveHistory.push({
            ballPos: { ...this.ballPos },
            gameState: this.gameState.map(row => [...row]),
            moveCount: this.moveCount
        });
        
        // Clear current ball position
        this.gameState[this.ballPos.row][this.ballPos.col] = BallPuzzleGame.CELL_TYPES.EMPTY;
        
        // Move ball to new position
        this.ballPos = { row: targetRow, col: targetCol };
        this.gameState[targetRow][targetCol] = BallPuzzleGame.CELL_TYPES.BALL;
        
        this.moveCount++;
        
        // Handle special cell effects
        this.handleSpecialEffects(targetRow, targetCol);
        
        // Check for victory
        if (this.checkVictory()) {
            this.handleVictory();
        }
        
        this.renderBoard();
        this.updateUI();
        this.saveGame();
    }

    handleSpecialEffects(row, col) {
        const cellType = this.gameState[row][col];
        
        switch (cellType) {
            case BallPuzzleGame.CELL_TYPES.ICE:
                // Ball slides on ice
                this.handleIceSlide(row, col);
                break;
            case BallPuzzleGame.CELL_TYPES.TELEPORTER:
                // Teleport to random empty cell
                this.handleTeleport(row, col);
                break;
            case BallPuzzleGame.CELL_TYPES.SWITCH:
                // Toggle switch state
                this.handleSwitch(row, col);
                break;
        }
    }

    handleIceSlide(row, col) {
        // Ball slides on ice until hitting wall or non-ice cell
        // This creates a chain reaction that can be challenging
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        
        // Determine slide direction based on previous move
        // For now, slide in a random direction
        const [dRow, dCol] = directions[Math.floor(Math.random() * directions.length)];
        
        let newRow = row + dRow;
        let newCol = col + dCol;
        
        // Slide until hitting obstacle
        while (this.isValidPosition(newRow, newCol) && 
               this.gameState[newRow][newCol] === BallPuzzleGame.CELL_TYPES.EMPTY) {
            newRow += dRow;
            newCol += dCol;
        }
        
        // Move back to last valid position
        newRow -= dRow;
        newCol -= dCol;
        
        if (newRow !== row || newCol !== col) {
            // Continue sliding
            this.gameState[row][col] = BallPuzzleGame.CELL_TYPES.EMPTY;
            this.ballPos = { row: newRow, col: newCol };
            this.gameState[newRow][newCol] = BallPuzzleGame.CELL_TYPES.BALL;
            
            // Check for victory after sliding
            if (this.checkVictory()) {
                this.handleVictory();
            }
        }
    }

    handleTeleport(row, col) {
        const emptyCells = [];
        for (let r = 0; r < this.gameState.length; r++) {
            for (let c = 0; c < this.gameState[0].length; c++) {
                if (this.gameState[r][c] === BallPuzzleGame.CELL_TYPES.EMPTY) {
                    emptyCells.push({ row: r, col: c });
                }
            }
        }
        
        if (emptyCells.length > 0) {
            const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            this.gameState[row][col] = BallPuzzleGame.CELL_TYPES.EMPTY;
            this.ballPos = randomCell;
            this.gameState[randomCell.row][randomCell.col] = BallPuzzleGame.CELL_TYPES.BALL;
        }
    }

    handleSwitch(row, col) {
        // Toggle switch state (could affect other elements in the level)
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (cell) {
            cell.classList.toggle('active');
        }
    }

    handleMovableBlockClick(row, col) {
        // Show valid moves for movable block
        this.showMovableBlockMoves(row, col);
    }

    showMovableBlockMoves(blockRow, blockCol) {
        // Clear previous highlights
        document.querySelectorAll('.cell').forEach(cell => {
            cell.style.boxShadow = '';
        });
        
        // Show valid moves for movable block
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        directions.forEach(([dRow, dCol]) => {
            const newRow = blockRow + dRow;
            const newCol = blockCol + dCol;
            
            if (this.isValidPosition(newRow, newCol) && 
                this.gameState[newRow][newCol] === BallPuzzleGame.CELL_TYPES.EMPTY) {
                const cell = document.querySelector(`[data-row="${newRow}"][data-col="${newCol}"]`);
                if (cell) {
                    cell.style.boxShadow = '0 0 10px rgba(245, 158, 11, 0.8)';
                    cell.addEventListener('click', () => this.moveBlock(blockRow, blockCol, newRow, newCol), { once: true });
                }
            }
        });
    }

    moveBlock(fromRow, fromCol, toRow, toCol) {
        // Save current state for undo
        this.moveHistory.push({
            ballPos: { ...this.ballPos },
            gameState: this.gameState.map(row => [...row]),
            moveCount: this.moveCount
        });
        
        // Move the block
        this.gameState[fromRow][fromCol] = BallPuzzleGame.CELL_TYPES.EMPTY;
        this.gameState[toRow][toCol] = BallPuzzleGame.CELL_TYPES.MOVABLE_BLOCK;
        
        this.moveCount++;
        
        this.renderBoard();
        this.updateUI();
        this.saveGame();
    }

    checkVictory() {
        return this.ballPos.row === this.holePos.row && this.ballPos.col === this.holePos.col;
    }

    handleVictory() {
        // Update best moves
        if (!this.bestMoves[this.currentLevel] || this.moveCount < this.bestMoves[this.currentLevel]) {
            this.bestMoves[this.currentLevel] = this.moveCount;
        }
        
        // Show victory modal
        document.getElementById('victory-moves').textContent = this.moveCount;
        document.getElementById('victory-best').textContent = this.bestMoves[this.currentLevel];
        document.getElementById('victory-modal').classList.remove('hidden');
        
        this.saveGame();
    }

    isValidPosition(row, col) {
        return row >= 0 && row < this.gameState.length && 
               col >= 0 && col < this.gameState[0].length;
    }

    updateUI() {
        document.getElementById('current-level').textContent = this.currentLevel;
        document.getElementById('move-count').textContent = this.moveCount;
        
        const best = this.bestMoves[this.currentLevel] || '-';
        document.getElementById('best-moves').textContent = best;
        
        // Update level selector
        this.updateLevelSelector();
    }

    createLevelSelector() {
        const levelGrid = document.getElementById('level-grid');
        levelGrid.innerHTML = '';
        
        // Show first 50 levels in selector
        for (let i = 1; i <= Math.min(50, this.levels.length); i++) {
            const levelBtn = document.createElement('button');
            levelBtn.className = 'level-btn';
            levelBtn.textContent = i;
            levelBtn.addEventListener('click', () => this.loadLevel(i));
            levelGrid.appendChild(levelBtn);
        }
    }

    updateLevelSelector() {
        document.querySelectorAll('.level-btn').forEach(btn => {
            const levelNum = parseInt(btn.textContent);
            btn.classList.remove('current', 'completed');
            
            if (levelNum === this.currentLevel) {
                btn.classList.add('current');
            } else if (this.bestMoves[levelNum]) {
                btn.classList.add('completed');
            }
        });
    }

    resetLevel() {
        this.loadLevel(this.currentLevel);
    }

    undoMove() {
        if (this.moveHistory.length > 0) {
            const lastState = this.moveHistory.pop();
            this.ballPos = lastState.ballPos;
            this.gameState = lastState.gameState;
            this.moveCount = lastState.moveCount;
            
            this.renderBoard();
            this.updateUI();
        }
    }

    nextLevel() {
        if (this.currentLevel < this.levels.length) {
            this.loadLevel(this.currentLevel + 1);
        }
    }

    previousLevel() {
        if (this.currentLevel > 1) {
            this.loadLevel(this.currentLevel - 1);
        }
    }

    setupEventListeners() {
        // Game controls
        document.getElementById('reset-btn').addEventListener('click', () => this.resetLevel());
        document.getElementById('undo-btn').addEventListener('click', () => this.undoMove());
        document.getElementById('prev-level-btn').addEventListener('click', () => this.previousLevel());
        document.getElementById('next-level-btn').addEventListener('click', () => this.nextLevel());
        
        // Victory modal
        document.getElementById('replay-btn').addEventListener('click', () => {
            document.getElementById('victory-modal').classList.add('hidden');
            this.resetLevel();
        });
        
        document.getElementById('next-level-modal-btn').addEventListener('click', () => {
            document.getElementById('victory-modal').classList.add('hidden');
            this.nextLevel();
        });
        
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (this.checkVictory()) return;
            
            const directions = {
                'ArrowUp': [-1, 0],
                'ArrowDown': [1, 0],
                'ArrowLeft': [0, -1],
                'ArrowRight': [0, 1]
            };
            
            if (directions[e.key]) {
                e.preventDefault();
                const [dRow, dCol] = directions[e.key];
                this.moveBallInDirection(dRow, dCol);
            }
        });
    }

    moveBallInDirection(dRow, dCol) {
        let newRow = this.ballPos.row + dRow;
        let newCol = this.ballPos.col + dCol;
        
        // Find the furthest valid position in this direction
        while (this.isValidPosition(newRow, newCol) && 
               this.gameState[newRow][newCol] === BallPuzzleGame.CELL_TYPES.EMPTY) {
            newRow += dRow;
            newCol += dCol;
        }
        
        // Move back one step to the last valid position
        newRow -= dRow;
        newCol -= dCol;
        
        if (newRow !== this.ballPos.row || newCol !== this.ballPos.col) {
            this.moveBall(newRow, newCol);
        }
    }

    saveGame() {
        const gameData = {
            currentLevel: this.currentLevel,
            bestMoves: this.bestMoves,
            timestamp: Date.now()
        };
        localStorage.setItem('ballPuzzleGame', JSON.stringify(gameData));
    }

    loadGame() {
        const savedData = localStorage.getItem('ballPuzzleGame');
        if (savedData) {
            try {
                const gameData = JSON.parse(savedData);
                this.currentLevel = gameData.currentLevel || 1;
                this.bestMoves = gameData.bestMoves || {};
                this.loadLevel(this.currentLevel);
            } catch (e) {
                console.error('Error loading saved game:', e);
            }
        }
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    try {
        console.log('Initializing Ball Puzzle Game...');
        new BallPuzzleGame();
        console.log('Game initialized successfully!');
    } catch (error) {
        console.error('Error initializing game:', error);
        alert('Error loading game. Please refresh the page.');
    }
}); 