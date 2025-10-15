// Constants
const ROWS = 20;
const COLS = 40;
const START_NODE_ROW = 10;
const START_NODE_COL = 5;
const END_NODE_ROW = 10;
const END_NODE_COL = 35;

// DOM Elements
const gridContainer = document.getElementById('grid');
const algorithmSelect = document.getElementById('algorithm-select');
const speedSlider = document.getElementById('speed-slider');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const clearPathBtn = document.getElementById('clear-path-btn');
const clearBoardBtn = document.getElementById('clear-board-btn');
const addWallBtn = document.getElementById('add-wall-btn');
const addWeightBtn = document.getElementById('add-weight-btn');
const algorithmTitle = document.getElementById('algorithm-title');
const algorithmDescription = document.getElementById('algorithm-description');
const timeComplexity = document.getElementById('time-complexity');
const spaceComplexity = document.getElementById('space-complexity');
const pseudocode = document.getElementById('pseudocode');
const visitedCount = document.getElementById('visited-count');
const pathLength = document.getElementById('path-length');
const timeTaken = document.getElementById('time-taken');

// Global Variables
let grid = [];
let startNode = null;
let endNode = null;
let isMouseDown = false;
let isVisualizing = false;
let isPaused = false;
let visualizationSpeed = 5;
let visualizationTimeout = null;
let currentAlgorithm = null;
let isAddingWalls = false;
let isAddingWeights = false;

// Node Class
class Node {
    constructor(row, col) {
        this.row = row;
        this.col = col;
        this.isStart = false;
        this.isEnd = false;
        this.isWall = false;
        this.isWeight = false;
        this.isVisited = false;
        this.isPath = false;
        this.distance = Infinity;
        this.heuristic = Infinity;
        this.totalCost = Infinity;
        this.previousNode = null;
        this.neighbors = [];
        this.element = document.createElement('div');
        this.element.className = 'grid-node';
        this.element.dataset.row = row;
        this.element.dataset.col = col;
        
        // Add event listeners
        this.element.addEventListener('mousedown', () => this.handleMouseDown());
        this.element.addEventListener('mouseenter', () => this.handleMouseEnter());
        this.element.addEventListener('mouseup', () => this.handleMouseUp());
        
        gridContainer.appendChild(this.element);
    }
    
    handleMouseDown() {
        if (isVisualizing) return;
        
        isMouseDown = true;
        
        if (this.isStart) {
            this.isStart = false;
            startNode = null;
            this.updateNode();
        } else if (this.isEnd) {
            this.isEnd = false;
            endNode = null;
            this.updateNode();
        } else if (isAddingWalls) {
            this.isWall = !this.isWall;
            this.updateNode();
        } else if (isAddingWeights) {
            this.isWeight = !this.isWeight;
            this.updateNode();
        }
    }
    
    handleMouseEnter() {
        if (!isMouseDown || isVisualizing) return;
        
        if (!startNode && !this.isEnd && !this.isWall && !this.isWeight) {
            this.isStart = true;
            startNode = this;
            this.updateNode();
        } else if (!endNode && !this.isStart && !this.isWall && !this.isWeight) {
            this.isEnd = true;
            endNode = this;
            this.updateNode();
        } else if (isAddingWalls) {
            this.isWall = !this.isWall;
            this.updateNode();
        } else if (isAddingWeights) {
            this.isWeight = !this.isWeight;
            this.updateNode();
        }
    }
    
    handleMouseUp() {
        isMouseDown = false;
    }
    
    updateNode() {
        this.element.className = 'grid-node';
        
        if (this.isStart) {
            this.element.classList.add('start');
        } else if (this.isEnd) {
            this.element.classList.add('end');
        } else if (this.isWall) {
            this.element.classList.add('wall');
        } else if (this.isWeight) {
            this.element.classList.add('weight');
        } else if (this.isPath) {
            this.element.classList.add('path');
        } else if (this.isVisited) {
            this.element.classList.add('visited');
        }
    }
    
    resetPathfinding() {
        this.isVisited = false;
        this.isPath = false;
        this.distance = Infinity;
        this.heuristic = Infinity;
        this.totalCost = Infinity;
        this.previousNode = null;
        this.updateNode();
    }
    
    resetAll() {
        this.resetPathfinding();
        this.isWall = false;
        this.isWeight = false;
        this.updateNode();
    }
    
    getNeighbors(grid) {
        const neighbors = [];
        const {row, col} = this;
        
        // Top
        if (row > 0) neighbors.push(grid[row - 1][col]);
        // Right
        if (col < COLS - 1) neighbors.push(grid[row][col + 1]);
        // Bottom
        if (row < ROWS - 1) neighbors.push(grid[row + 1][col]);
        // Left
        if (col > 0) neighbors.push(grid[row][col - 1]);
        
        return neighbors.filter(neighbor => !neighbor.isWall);
    }
}

// Initialize Grid
function initializeGrid() {
    grid = [];
    gridContainer.innerHTML = '';
    
    for (let row = 0; row < ROWS; row++) {
        const currentRow = [];
        for (let col = 0; col < COLS; col++) {
            const node = new Node(row, col);
            currentRow.push(node);
            
            if (row === START_NODE_ROW && col === START_NODE_COL) {
                node.isStart = true;
                startNode = node;
            }
            
            if (row === END_NODE_ROW && col === END_NODE_COL) {
                node.isEnd = true;
                endNode = node;
            }
            
            node.updateNode();
        }
        grid.push(currentRow);
    }
    
    // Update neighbors after grid is created
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            grid[row][col].neighbors = grid[row][col].getNeighbors(grid);
        }
    }
}

// Reset Functions
function resetPathfinding() {
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            grid[row][col].resetPathfinding();
        }
    }
    
    visitedCount.textContent = '0';
    pathLength.textContent = '0';
    timeTaken.textContent = '0ms';
}

function resetAll() {
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            grid[row][col].resetAll();
        }
    }
    
    // Reset start and end nodes
    startNode = grid[START_NODE_ROW][START_NODE_COL];
    endNode = grid[END_NODE_ROW][END_NODE_COL];
    startNode.isStart = true;
    endNode.isEnd = true;
    startNode.updateNode();
    endNode.updateNode();
    
    visitedCount.textContent = '0';
    pathLength.textContent = '0';
    timeTaken.textContent = '0ms';
}

// Pathfinding Algorithms
function dijkstra() {
    const visitedNodesInOrder = [];
    const unvisitedNodes = getAllNodes();
    startNode.distance = 0;
    
    while (unvisitedNodes.length) {
        sortNodesByDistance(unvisitedNodes);
        const closestNode = unvisitedNodes.shift();
        
        if (closestNode.isWall) continue;
        if (closestNode.distance === Infinity) return visitedNodesInOrder;
        
        closestNode.isVisited = true;
        visitedNodesInOrder.push(closestNode);
        
        if (closestNode === endNode) return visitedNodesInOrder;
        
        updateUnvisitedNeighbors(closestNode);
    }
    
    return visitedNodesInOrder;
}

function aStar() {
    const visitedNodesInOrder = [];
    const openSet = [startNode];
    const closedSet = [];
    
    startNode.distance = 0;
    startNode.heuristic = heuristic(startNode, endNode);
    startNode.totalCost = startNode.distance + startNode.heuristic;
    
    while (openSet.length) {
        sortNodesByTotalCost(openSet);
        const currentNode = openSet.shift();
        
        if (currentNode.isWall) continue;
        if (currentNode === endNode) return visitedNodesInOrder;
        
        currentNode.isVisited = true;
        visitedNodesInOrder.push(currentNode);
        closedSet.push(currentNode);
        
        for (const neighbor of currentNode.neighbors) {
            if (closedSet.includes(neighbor) || neighbor.isWall) continue;
            
            const tentativeDistance = currentNode.distance + (neighbor.isWeight ? 5 : 1);
            
            if (!openSet.includes(neighbor)) {
                openSet.push(neighbor);
            } else if (tentativeDistance >= neighbor.distance) {
                continue;
            }
            
            neighbor.previousNode = currentNode;
            neighbor.distance = tentativeDistance;
            neighbor.heuristic = heuristic(neighbor, endNode);
            neighbor.totalCost = neighbor.distance + neighbor.heuristic;
        }
    }
    
    return visitedNodesInOrder;
}

function heuristic(nodeA, nodeB) {
    // Manhattan distance
    return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
}

// Helper Functions
function getAllNodes() {
    const nodes = [];
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            nodes.push(grid[row][col]);
        }
    }
    return nodes;
}

function sortNodesByDistance(unvisitedNodes) {
    unvisitedNodes.sort((nodeA, nodeB) => nodeA.distance - nodeB.distance);
}

function sortNodesByTotalCost(nodes) {
    nodes.sort((nodeA, nodeB) => nodeA.totalCost - nodeB.totalCost);
}

function updateUnvisitedNeighbors(node) {
    for (const neighbor of node.neighbors) {
        const weight = neighbor.isWeight ? 5 : 1;
        if (neighbor.distance > node.distance + weight) {
            neighbor.distance = node.distance + weight;
            neighbor.previousNode = node;
        }
    }
}

function getNodesInShortestPathOrder(endNode) {
    const nodesInShortestPathOrder = [];
    let currentNode = endNode;
    while (currentNode !== null && currentNode !== startNode) {
        nodesInShortestPathOrder.unshift(currentNode);
        currentNode = currentNode.previousNode;
    }
    return nodesInShortestPathOrder;
}

// Visualization Functions
function visualizeAlgorithm() {
    if (isVisualizing || !startNode || !endNode) return;
    
    resetPathfinding();
    isVisualizing = true;
    isPaused = false;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    clearPathBtn.disabled = true;
    clearBoardBtn.disabled = true;
    algorithmSelect.disabled = true;
    addWallBtn.disabled = true;
    addWeightBtn.disabled = true;
    
    currentAlgorithm = algorithmSelect.value;
    updateAlgorithmInfo();
    
    let visitedNodesInOrder = [];
    const startTime = performance.now();
    
    // Run algorithm
    switch (currentAlgorithm) {
        case 'dijkstra':
            visitedNodesInOrder = dijkstra();
            break;
        case 'astar':
            visitedNodesInOrder = aStar();
            break;
        // Add other algorithms here
    }
    
    const endTime = performance.now();
    const executionTime = endTime - startTime;
    
    const nodesInShortestPathOrder = getNodesInShortestPathOrder(endNode);
    visitedCount.textContent = visitedNodesInOrder.length;
    pathLength.textContent = nodesInShortestPathOrder.length;
    timeTaken.textContent = `${Math.round(executionTime)}ms`;
    
    animateAlgorithm(visitedNodesInOrder, nodesInShortestPathOrder);
}

function animateAlgorithm(visitedNodesInOrder, nodesInShortestPathOrder) {
    if (isPaused) return;
    
    for (let i = 0; i <= visitedNodesInOrder.length; i++) {
        if (i === visitedNodesInOrder.length) {
            visualizationTimeout = setTimeout(() => {
                animateShortestPath(nodesInShortestPathOrder);
            }, i * (100 / visualizationSpeed));
            return;
        }
        
        visualizationTimeout = setTimeout(() => {
            const node = visitedNodesInOrder[i];
            node.isVisited = true;
            node.updateNode();
        }, i * (100 / visualizationSpeed));
    }
}

function animateShortestPath(nodesInShortestPathOrder) {
    for (let i = 0; i < nodesInShortestPathOrder.length; i++) {
        visualizationTimeout = setTimeout(() => {
            const node = nodesInShortestPathOrder[i];
            node.isPath = true;
            node.updateNode();
            
            if (i === nodesInShortestPathOrder.length - 1) {
                finishVisualization();
            }
        }, i * (100 / visualizationSpeed));
    }
}

function finishVisualization() {
    isVisualizing = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    clearPathBtn.disabled = false;
    clearBoardBtn.disabled = false;
    algorithmSelect.disabled = false;
    addWallBtn.disabled = false;
    addWeightBtn.disabled = false;
}

function pauseVisualization() {
    if (!isVisualizing) return;
    
    isPaused = true;
    clearTimeout(visualizationTimeout);
    pauseBtn.disabled = true;
    startBtn.disabled = false;
    startBtn.innerHTML = '<i class="fas fa-play"></i> Resume';
}

// Algorithm Information
function updateAlgorithmInfo() {
    const algorithm = algorithmSelect.value;
    
    switch (algorithm) {
        case 'astar':
            algorithmTitle.textContent = 'A* Search Algorithm';
            algorithmDescription.innerHTML = `
                <p>A* is an informed search algorithm that finds the shortest path between two nodes. 
                It uses a heuristic to guide its search, making it more efficient than Dijkstra's 
                for many pathfinding problems.</p>
                <p><strong>Guarantees shortest path:</strong> Yes (with admissible heuristic)</p>
            `;
            timeComplexity.textContent = 'O(E) = O(b^d)';
            spaceComplexity.textContent = 'O(V) = O(b^d)';
            pseudocode.textContent = `
function A_Star(start, goal)
    openSet := {start}
    cameFrom := empty map
    gScore := map with default value of Infinity
    gScore[start] := 0
    fScore := map with default value of Infinity
    fScore[start] := heuristic(start, goal)
    
    while openSet is not empty
        current := node in openSet with lowest fScore
        if current == goal
            return reconstruct_path(cameFrom, current)
        
        openSet.Remove(current)
        for each neighbor of current
            tentative_gScore := gScore[current] + d(current, neighbor)
            if tentative_gScore < gScore[neighbor]
                cameFrom[neighbor] := current
                gScore[neighbor] := tentative_gScore
                fScore[neighbor] := gScore[neighbor] + heuristic(neighbor, goal)
                if neighbor not in openSet
                    openSet.Add(neighbor)
    
    return failure
            `;
            break;
            
        case 'dijkstra':
            algorithmTitle.textContent = "Dijkstra's Algorithm";
            algorithmDescription.innerHTML = `
                <p>Dijkstra's algorithm finds the shortest paths between nodes in a graph. 
                It works for graphs with non-negative edge weights.</p>
                <p><strong>Guarantees shortest path:</strong> Yes</p>
            `;
            timeComplexity.textContent = 'O(V^2)';
            spaceComplexity.textContent = 'O(V)';
            pseudocode.textContent = `
function Dijkstra(Graph, source)
    dist[source] := 0
    create vertex set Q
    
    for each vertex v in Graph
        if v ≠ source
            dist[v] := INFINITY
        Q.add_with_priority(v, dist[v])
    
    while Q is not empty
        u := Q.extract_min()
        for each neighbor v of u
            alt := dist[u] + length(u, v)
            if alt < dist[v]
                dist[v] := alt
                Q.decrease_priority(v, alt)
    
    return dist
            `;
            break;
            
        // Add other algorithms here
    }
}

// Event Listeners
window.addEventListener('load', () => {
    initializeGrid();
    updateAlgorithmInfo();
});

startBtn.addEventListener('click', visualizeAlgorithm);
pauseBtn.addEventListener('click', pauseVisualization);
clearPathBtn.addEventListener('click', resetPathfinding);
clearBoardBtn.addEventListener('click', resetAll);

algorithmSelect.addEventListener('change', updateAlgorithmInfo);
speedSlider.addEventListener('input', () => {
    visualizationSpeed = speedSlider.value;
});

addWallBtn.addEventListener('click', () => {
    isAddingWalls = !isAddingWalls;
    isAddingWeights = false;
    addWallBtn.classList.toggle('active', isAddingWalls);
    addWeightBtn.classList.remove('active');
});

addWeightBtn.addEventListener('click', () => {
    isAddingWeights = !isAddingWeights;
    isAddingWalls = false;
    addWeightBtn.classList.toggle('active', isAddingWeights);
    addWallBtn.classList.remove('active');
});

// Mouse events for the grid
document.addEventListener('mousedown', () => {
    isMouseDown = true;
});

document.addEventListener('mouseup', () => {
    isMouseDown = false;
});