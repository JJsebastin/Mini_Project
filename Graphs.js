document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const algorithmSelect = document.getElementById('algorithm-select');
    const addNodeBtn = document.getElementById('add-node-btn');
    const addEdgeBtn = document.getElementById('add-edge-btn');
    const deleteBtn = document.getElementById('delete-btn');
    const directedBtn = document.getElementById('directed-btn');
    const randomBtn = document.getElementById('random-btn');
    const clearBtn = document.getElementById('clear-btn');
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const prevStepBtn = document.getElementById('prev-step');
    const nextStepBtn = document.getElementById('next-step');
    const resetBtn = document.getElementById('reset-btn');
    const speedSlider = document.getElementById('speed-slider');
    const statusMessage = document.getElementById('status-message');
    const nodeCount = document.getElementById('node-count');
    const edgeCount = document.getElementById('edge-count');
    const stepCounter = document.getElementById('step-counter');
    const pseudocodeText = document.getElementById('pseudocode-text');
    const timeComplexity = document.getElementById('time-complexity');
    const spaceComplexity = document.getElementById('space-complexity');
    const descriptionText = document.getElementById('description-text');
    const graphCanvas = document.getElementById('graph-canvas');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');

    // Graph state
    let graph = {
        nodes: [],
        edges: [],
        directed: false,
        nextNodeId: 1,
        selectedTool: 'add-node',
        selectedAlgorithm: 'bfs',
        animationSpeed: 5,
        isAnimationRunning: false,
        currentStep: 0,
        totalSteps: 0,
        animationInterval: null,
        selectedNodeForEdge: null
    };

    // Algorithm state
    let algorithmState = {
        visited: new Set(),
        queue: [],
        stack: [],
        current: null,
        processed: new Set(),
        includedEdges: new Set(),
        steps: [],
        currentStepIndex: -1,
        history: []
    };

    // Canvas setup
    const ctx = graphCanvas.getContext('2d');
    let canvasWidth = graphCanvas.width = graphCanvas.offsetWidth;
    let canvasHeight = graphCanvas.height = 500;

    // Tab switching
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabId = button.getAttribute('data-tab');
            
            // Update active tab button
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Show corresponding tab pane
            tabPanes.forEach(pane => pane.classList.remove('active'));
            document.getElementById(tabId).classList.add('active');
        });
    });

    // Tool selection
    addNodeBtn.addEventListener('click', () => selectTool('add-node'));
    addEdgeBtn.addEventListener('click', () => selectTool('add-edge'));
    deleteBtn.addEventListener('click', () => selectTool('delete'));
    directedBtn.addEventListener('click', toggleDirected);

    function selectTool(tool) {
        graph.selectedTool = tool;
        
        // Reset any selected node for edge creation
        if (graph.selectedNodeForEdge) {
            const node = graph.nodes.find(n => n.id === graph.selectedNodeForEdge.id);
            if (node) node.color = 'unvisited';
            graph.selectedNodeForEdge = null;
        }
        
        // Update button states
        addNodeBtn.classList.remove('active');
        addEdgeBtn.classList.remove('active');
        deleteBtn.classList.remove('active');
        
        switch(tool) {
            case 'add-node':
                addNodeBtn.classList.add('active');
                statusMessage.textContent = 'Add Node mode: Click on canvas to add a node';
                break;
            case 'add-edge':
                addEdgeBtn.classList.add('active');
                statusMessage.textContent = 'Add Edge mode: Click two nodes to connect them';
                break;
            case 'delete':
                deleteBtn.classList.add('active');
                statusMessage.textContent = 'Delete mode: Click on nodes or edges to delete them';
                break;
        }
        
        drawGraph();
    }

    function toggleDirected() {
        graph.directed = !graph.directed;
        directedBtn.classList.toggle('active', graph.directed);
        statusMessage.textContent = `Graph is now ${graph.directed ? 'directed' : 'undirected'}`;
        drawGraph();
    }

    // Graph manipulation
    graphCanvas.addEventListener('click', handleCanvasClick);

    function handleCanvasClick(event) {
        const rect = graphCanvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        switch(graph.selectedTool) {
            case 'add-node':
                addNode(x, y);
                break;
            case 'add-edge':
                handleAddEdge(x, y);
                break;
            case 'delete':
                handleDelete(x, y);
                break;
        }
    }

    function addNode(x, y) {
        const newNode = {
            id: graph.nextNodeId++,
            x: x,
            y: y,
            radius: 20,
            color: 'unvisited'
        };
        graph.nodes.push(newNode);
        updateCounts();
        statusMessage.textContent = `Added node ${newNode.id}`;
        drawGraph();
    }

    function handleAddEdge(x, y) {
        const clickedNode = findNodeAtPosition(x, y);
        
        if (!clickedNode) return;
        
        if (!graph.selectedNodeForEdge) {
            graph.selectedNodeForEdge = clickedNode;
            clickedNode.color = 'current';
            statusMessage.textContent = `Selected node ${clickedNode.id}. Now click another node to create an edge.`;
        } else if (graph.selectedNodeForEdge.id === clickedNode.id) {
            statusMessage.textContent = 'Cannot create an edge to the same node. Select a different node.';
            graph.selectedNodeForEdge.color = 'unvisited';
            graph.selectedNodeForEdge = null;
        } else {
            addEdge(graph.selectedNodeForEdge, clickedNode);
            graph.selectedNodeForEdge.color = 'unvisited';
            graph.selectedNodeForEdge = null;
        }
        
        drawGraph();
    }

    function addEdge(node1, node2) {
        // Check if edge already exists
        const edgeExists = graph.edges.some(edge => 
            (edge.from === node1.id && edge.to === node2.id) || 
            (!graph.directed && edge.from === node2.id && edge.to === node1.id)
        );
        
        if (edgeExists) {
            statusMessage.textContent = 'Edge already exists between these nodes';
            return;
        }
        
        const newEdge = {
            from: node1.id,
            to: node2.id,
            directed: graph.directed,
            color: 'unvisited',
            weight: Math.floor(Math.random() * 10) + 1 // Random weight for MST algorithms
        };
        
        graph.edges.push(newEdge);
        updateCounts();
        statusMessage.textContent = `Added edge between node ${node1.id} and node ${node2.id} (weight: ${newEdge.weight})`;
    }

    function handleDelete(x, y) {
        // Check if a node was clicked
        const clickedNode = findNodeAtPosition(x, y);
        if (clickedNode) {
            // Remove the node and all connected edges
            graph.nodes = graph.nodes.filter(node => node.id !== clickedNode.id);
            graph.edges = graph.edges.filter(edge => 
                edge.from !== clickedNode.id && edge.to !== clickedNode.id
            );
            updateCounts();
            statusMessage.textContent = `Deleted node ${clickedNode.id}`;
            drawGraph();
            return;
        }
        
        // Check if an edge was clicked
        const clickedEdge = findEdgeAtPosition(x, y);
        if (clickedEdge) {
            graph.edges = graph.edges.filter(edge => 
                !(edge.from === clickedEdge.from && edge.to === clickedEdge.to)
            );
            updateCounts();
            statusMessage.textContent = `Deleted edge between node ${clickedEdge.from} and node ${clickedEdge.to}`;
            drawGraph();
        }
    }

    // Helper functions
    function findNodeAtPosition(x, y) {
        return graph.nodes.find(node => {
            const distance = Math.sqrt((node.x - x) ** 2 + (node.y - y) ** 2);
            return distance <= node.radius;
        });
    }

    function findEdgeAtPosition(x, y) {
        for (const edge of graph.edges) {
            const fromNode = graph.nodes.find(n => n.id === edge.from);
            const toNode = graph.nodes.find(n => n.id === edge.to);
            
            if (!fromNode || !toNode) continue;
            
            // Simple edge hit detection
            const edgeLength = Math.sqrt((toNode.x - fromNode.x) ** 2 + (toNode.y - fromNode.y) ** 2);
            const distanceToLine = distancePointToLine(
                {x, y},
                {x: fromNode.x, y: fromNode.y},
                {x: toNode.x, y: toNode.y}
            );
            
            if (distanceToLine < 10 && isPointBetweenNodes(x, y, fromNode, toNode)) {
                return edge;
            }
        }
        return null;
    }

    function distancePointToLine(point, lineStart, lineEnd) {
        const A = point.x - lineStart.x;
        const B = point.y - lineStart.y;
        const C = lineEnd.x - lineStart.x;
        const D = lineEnd.y - lineStart.y;

        const dot = A * C + B * D;
        const len_sq = C * C + D * D;
        let param = -1;
        if (len_sq !== 0) param = dot / len_sq;

        let xx, yy;

        if (param < 0) {
            xx = lineStart.x;
            yy = lineStart.y;
        } else if (param > 1) {
            xx = lineEnd.x;
            yy = lineEnd.y;
        } else {
            xx = lineStart.x + param * C;
            yy = lineStart.y + param * D;
        }

        const dx = point.x - xx;
        const dy = point.y - yy;
        return Math.sqrt(dx * dx + dy * dy);
    }

    function isPointBetweenNodes(x, y, node1, node2) {
        const minX = Math.min(node1.x, node2.x);
        const maxX = Math.max(node1.x, node2.x);
        const minY = Math.min(node1.y, node2.y);
        const maxY = Math.max(node1.y, node2.y);
        
        return x >= minX - 20 && x <= maxX + 20 && y >= minY - 20 && y <= maxY + 20;
    }

    function getNeighbors(nodeId) {
        return graph.edges
            .filter(edge => edge.from === nodeId || (!graph.directed && edge.to === nodeId))
            .map(edge => edge.from === nodeId ? edge.to : edge.from)
            .map(id => graph.nodes.find(n => n.id === id));
    }

    function updateCounts() {
        nodeCount.textContent = graph.nodes.length;
        edgeCount.textContent = graph.edges.length;
    }

    // Drawing functions
    function drawGraph() {
        // Clear canvas
        ctx.clearRect(0, 0, graphCanvas.width, graphCanvas.height);
        
        // Draw edges first (so nodes appear on top)
        graph.edges.forEach(edge => drawEdge(edge));
        
        // Draw nodes
        graph.nodes.forEach(node => drawNode(node));
        
        // Highlight selected node for edge creation
        if (graph.selectedNodeForEdge) {
            const node = graph.nodes.find(n => n.id === graph.selectedNodeForEdge.id);
            if (node) {
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.radius + 5, 0, Math.PI * 2);
                ctx.strokeStyle = '#7209b7';
                ctx.lineWidth = 3;
                ctx.stroke();
            }
        }
    }

    function drawNode(node) {
        // Draw node
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        
        // Set color based on node state
        switch(node.color) {
            case 'visited':
                ctx.fillStyle = '#f8961e'; // checking (orange)
                break;
            case 'current':
                ctx.fillStyle = '#7209b7'; // current (purple)
                break;
            case 'queue':
            case 'stack':
                ctx.fillStyle = '#b5179e'; // range (pink)
                break;
            case 'processed':
                ctx.fillStyle = '#4cc9f0'; // found (light blue)
                break;
            default:
                ctx.fillStyle = '#4361ee'; // default (blue)
        }
        
        ctx.fill();
        
        // Draw node border
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Draw node ID
        ctx.fillStyle = '#ffffff';
        ctx.font = '14px Poppins';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(node.id, node.x, node.y);
    }

    function drawEdge(edge) {
        const fromNode = graph.nodes.find(n => n.id === edge.from);
        const toNode = graph.nodes.find(n => n.id === edge.to);
        
        if (!fromNode || !toNode) return;
        
        // Calculate angle between nodes
        const angle = Math.atan2(toNode.y - fromNode.y, toNode.x - fromNode.x);
        
        // Adjust start and end points to be on the node's circumference
        const startX = fromNode.x + Math.cos(angle) * fromNode.radius;
        const startY = fromNode.y + Math.sin(angle) * fromNode.radius;
        const endX = toNode.x - Math.cos(angle) * toNode.radius;
        const endY = toNode.y - Math.sin(angle) * toNode.radius;
        
        // Draw edge line
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        
        // Set edge color based on state
        switch(edge.color) {
            case 'visited':
                ctx.strokeStyle = '#f8961e'; // checking (orange)
                break;
            case 'included':
                ctx.strokeStyle = '#4cc9f0'; // found (light blue)
                break;
            case 'current':
                ctx.strokeStyle = '#7209b7'; // current (purple)
                break;
            default:
                ctx.strokeStyle = '#6c757d'; // default (gray)
        }
        
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Draw edge weight
        const midX = (startX + endX) / 2;
        const midY = (startY + endY) / 2;
        ctx.fillStyle = '#212529';
        ctx.font = '12px Poppins';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(edge.weight || '', midX, midY);
        
        // Draw arrowhead for directed edges
        if (edge.directed) {
            const arrowSize = 10;
            const arrowAngle = Math.PI / 6; // 30 degrees
            
            // Calculate arrow points
            const arrowPoint1X = endX - arrowSize * Math.cos(angle - arrowAngle);
            const arrowPoint1Y = endY - arrowSize * Math.sin(angle - arrowAngle);
            const arrowPoint2X = endX - arrowSize * Math.cos(angle + arrowAngle);
            const arrowPoint2Y = endY - arrowSize * Math.sin(angle + arrowAngle);
            
            // Draw arrow
            ctx.beginPath();
            ctx.moveTo(endX, endY);
            ctx.lineTo(arrowPoint1X, arrowPoint1Y);
            ctx.moveTo(endX, endY);
            ctx.lineTo(arrowPoint2X, arrowPoint2Y);
            ctx.strokeStyle = ctx.strokeStyle; // Same color as edge
            ctx.lineWidth = 3;
            ctx.stroke();
        }
    }

    // Algorithm controls
    algorithmSelect.addEventListener('change', updateAlgorithmInfo);
    startBtn.addEventListener('click', startAlgorithm);
    pauseBtn.addEventListener('click', pauseAlgorithm);
    prevStepBtn.addEventListener('click', prevStep);
    nextStepBtn.addEventListener('click', nextStep);
    resetBtn.addEventListener('click', resetAlgorithm);
    speedSlider.addEventListener('input', updateSpeed);
    clearBtn.addEventListener('click', clearGraph);
    randomBtn.addEventListener('click', generateRandomGraph);

    function updateAlgorithmInfo() {
        graph.selectedAlgorithm = algorithmSelect.value;
        
        const algorithms = {
            'bfs': {
                name: 'Breadth-First Search',
                description: 'BFS explores all neighbor nodes at the present depth prior to moving on to nodes at the next depth level. It uses a queue to keep track of nodes to visit next, ensuring nodes are visited in order of their distance from the starting node.',
                time: 'O(V + E)',
                space: 'O(V)',
                pseudocode: `function BFS(graph, startNode):
  queue = new Queue()
  visited = new Set()
  
  queue.enqueue(startNode)
  visited.add(startNode)
  
  while not queue.isEmpty():
    currentNode = queue.dequeue()
    process(currentNode)
    
    for neighbor in graph.getNeighbors(currentNode):
      if neighbor not in visited:
        queue.enqueue(neighbor)
        visited.add(neighbor)`
            },
            'dfs': {
                name: 'Depth-First Search',
                description: 'DFS explores as far as possible along each branch before backtracking. It uses a stack (either explicitly or through recursion) to keep track of nodes to visit next, resulting in a more aggressive exploration of paths.',
                time: 'O(V + E)',
                space: 'O(V)',
                pseudocode: `function DFS(graph, startNode):
  stack = new Stack()
  visited = new Set()
  
  stack.push(startNode)
  
  while not stack.isEmpty():
    currentNode = stack.pop()
    
    if currentNode not in visited:
      visited.add(currentNode)
      process(currentNode)
      
      for neighbor in graph.getNeighbors(currentNode):
        if neighbor not in visited:
          stack.push(neighbor)`
            },
            'kruskal': {
                name: "Kruskal's MST",
                description: "Kruskal's algorithm finds a minimum spanning tree for a connected weighted graph. It sorts all edges from lowest to highest weight, then adds them to the spanning tree if they don't form a cycle, using a disjoint-set (union-find) data structure to efficiently check for cycles.",
                time: 'O(E log E)',
                space: 'O(V + E)',
                pseudocode: `function KruskalMST(graph):
  result = []
  sortedEdges = sort all edges by weight
  disjointSet = new DisjointSet(graph.nodes)
  
  for edge in sortedEdges:
    if disjointSet.find(edge.from) != disjointSet.find(edge.to):
      result.add(edge)
      disjointSet.union(edge.from, edge.to)
  
  return result`
            },
            'prim': {
                name: "Prim's MST",
                description: "Prim's algorithm finds a minimum spanning tree by growing the tree one vertex at a time from an arbitrary starting vertex. At each step, it adds the cheapest edge that connects a vertex in the tree to a vertex outside the tree, typically implemented with a priority queue for efficiency.",
                time: 'O(E log V)',
                space: 'O(V + E)',
                pseudocode: `function PrimMST(graph, startNode):
  minHeap = new MinHeap()
  inMST = new Set()
  result = []
  
  minHeap.insert({node: startNode, weight: 0, from: null})
  
  while not minHeap.isEmpty():
    current = minHeap.extractMin()
    
    if current.node not in inMST:
      inMST.add(current.node)
      if current.from != null:
        result.add(edge from current.from to current.node)
      
      for neighbor in graph.getNeighbors(current.node):
        if neighbor not in inMST:
          minHeap.insert({node: neighbor, weight: edgeWeight, from: current.node})
  
  return result`
            }
        };
        
        const algo = algorithms[graph.selectedAlgorithm];
        pseudocodeText.textContent = algo.pseudocode;
        timeComplexity.textContent = algo.time;
        spaceComplexity.textContent = algo.space;
        descriptionText.innerHTML = `<p><strong>${algo.name}</strong></p><p>${algo.description}</p>`;
    }

    function startAlgorithm() {
        if (graph.nodes.length === 0) {
            statusMessage.textContent = 'Cannot run algorithm on empty graph';
            return;
        }
        
        // Reset visualization
        resetVisualization();
        
        // Initialize algorithm state
        algorithmState = {
            visited: new Set(),
            queue: [],
            stack: [],
            current: null,
            processed: new Set(),
            includedEdges: new Set(),
            steps: [],
            currentStepIndex: -1,
            history: []
        };
        
        // Prepare the algorithm steps
        prepareAlgorithmSteps();
        
        if (algorithmState.steps.length === 0) {
            statusMessage.textContent = 'No steps to execute for this algorithm';
            return;
        }
        
        graph.isAnimationRunning = true;
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        prevStepBtn.disabled = false;
        nextStepBtn.disabled = false;
        resetBtn.disabled = true;
        
        statusMessage.textContent = `Running ${algorithmSelect.options[algorithmSelect.selectedIndex].text}...`;
        graph.currentStep = 0;
        graph.totalSteps = algorithmState.steps.length;
        stepCounter.textContent = `0/${graph.totalSteps}`;
        
        // Start animation
        const speed = 1100 - (graph.animationSpeed * 100);
        graph.animationInterval = setInterval(executeNextStep, speed);
    }

    function prepareAlgorithmSteps() {
        const startNode = graph.nodes[0]; // Start with first node for simplicity
        
        switch(graph.selectedAlgorithm) {
            case 'bfs':
                prepareBFSSteps(startNode);
                break;
            case 'dfs':
                prepareDFSSteps(startNode);
                break;
            case 'kruskal':
                prepareKruskalSteps();
                break;
            case 'prim':
                preparePrimSteps(startNode);
                break;
        }
    }

    function prepareBFSSteps(startNode) {
        const queue = [startNode];
        const visited = new Set([startNode.id]);
        const steps = [];
        
        steps.push({
            action: 'enqueue',
            node: startNode,
            message: `Starting BFS from node ${startNode.id}`
        });
        
        while (queue.length > 0) {
            const currentNode = queue.shift();
            
            steps.push({
                action: 'dequeue',
                node: currentNode,
                message: `Processing node ${currentNode.id}`
            });
            
            const neighbors = getNeighbors(currentNode.id);
            
            for (const neighbor of neighbors) {
                if (!visited.has(neighbor.id)) {
                    visited.add(neighbor.id);
                    queue.push(neighbor);
                    
                    // Find the edge between current node and neighbor
                    const edge = graph.edges.find(e => 
                        (e.from === currentNode.id && e.to === neighbor.id) || 
                        (!graph.directed && e.from === neighbor.id && e.to === currentNode.id)
                    );
                    
                    steps.push({
                        action: 'visit',
                        node: neighbor,
                        edge: edge,
                        message: `Discovered node ${neighbor.id} from node ${currentNode.id}`
                    });
                    
                    steps.push({
                        action: 'enqueue',
                        node: neighbor,
                        message: `Added node ${neighbor.id} to queue`
                    });
                }
            }
            
            steps.push({
                action: 'process',
                node: currentNode,
                message: `Finished processing node ${currentNode.id}`
            });
        }
        
        steps.push({
            action: 'complete',
            message: 'BFS traversal complete'
        });
        
        algorithmState.steps = steps;
    }

    function prepareDFSSteps(startNode) {
        const stack = [startNode];
        const visited = new Set();
        const steps = [];
        
        steps.push({
            action: 'push',
            node: startNode,
            message: `Starting DFS from node ${startNode.id}`
        });
        
        while (stack.length > 0) {
            const currentNode = stack.pop();
            
            if (!visited.has(currentNode.id)) {
                visited.add(currentNode.id);
                
                steps.push({
                    action: 'visit',
                    node: currentNode,
                    message: `Visiting node ${currentNode.id}`
                });
                
                const neighbors = getNeighbors(currentNode.id);
                
                for (const neighbor of neighbors) {
                    if (!visited.has(neighbor.id)) {
                        // Find the edge between current node and neighbor
                        const edge = graph.edges.find(e => 
                            (e.from === currentNode.id && e.to === neighbor.id) || 
                            (!graph.directed && e.from === neighbor.id && e.to === currentNode.id)
                        );
                        
                        steps.push({
                            action: 'discover',
                            node: neighbor,
                            edge: edge,
                            message: `Discovered node ${neighbor.id} from node ${currentNode.id}`
                        });
                        
                        steps.push({
                            action: 'push',
                            node: neighbor,
                            message: `Pushed node ${neighbor.id} to stack`
                        });
                    }
                }
                
                steps.push({
                    action: 'process',
                    node: currentNode,
                    message: `Finished processing node ${currentNode.id}`
                });
            }
        }
        
        steps.push({
            action: 'complete',
            message: 'DFS traversal complete'
        });
        
        algorithmState.steps = steps;
    }

    function prepareKruskalSteps() {
        // Sort edges by weight
        const sortedEdges = [...graph.edges].sort((a, b) => a.weight - b.weight);
        const parent = {};
        const steps = [];
        
        // Initialize parent pointers
        graph.nodes.forEach(node => {
            parent[node.id] = node.id;
        });
        
        function find(u) {
            while (parent[u] !== u) {
                u = parent[u];
            }
            return u;
        }
        
        function union(u, v) {
            const rootU = find(u);
            const rootV = find(v);
            if (rootU !== rootV) {
                parent[rootV] = rootU;
                return true;
            }
            return false;
        }
        
        steps.push({
            action: 'init',
            message: 'Starting Kruskal\'s algorithm: sorting edges by weight'
        });
        
        for (const edge of sortedEdges) {
            steps.push({
                action: 'consider',
                edge: edge,
                message: `Considering edge ${edge.from}-${edge.to} (weight: ${edge.weight})`
            });
            
            if (find(edge.from) !== find(edge.to)) {
                union(edge.from, edge.to);
                
                steps.push({
                    action: 'include',
                    edge: edge,
                    message: `Included edge ${edge.from}-${edge.to} in MST`
                });
            } else {
                steps.push({
                    action: 'reject',
                    edge: edge,
                    message: `Rejected edge ${edge.from}-${edge.to} (would create cycle)`
                });
            }
        }
        
        steps.push({
            action: 'complete',
            message: 'Minimum Spanning Tree complete'
        });
        
        algorithmState.steps = steps;
    }

    function preparePrimSteps(startNode) {
        const inMST = new Set();
        const edges = [];
        const steps = [];
        
        // Add all edges to a list
        graph.edges.forEach(edge => {
            edges.push({...edge, fromNode: graph.nodes.find(n => n.id === edge.from)});
            if (!graph.directed) {
                edges.push({...edge, fromNode: graph.nodes.find(n => n.id === edge.to), to: edge.from});
            }
        });
        
        // Start with the first node
        inMST.add(startNode.id);
        steps.push({
            action: 'start',
            node: startNode,
            message: `Starting Prim's algorithm from node ${startNode.id}`
        });
        
        // Get all edges connected to the start node
        const candidateEdges = edges.filter(edge => edge.from === startNode.id);
        
        while (inMST.size < graph.nodes.length && candidateEdges.length > 0) {
            // Find the minimum weight edge
            candidateEdges.sort((a, b) => a.weight - b.weight);
            const minEdge = candidateEdges.shift();
            
            if (!inMST.has(minEdge.to)) {
                steps.push({
                    action: 'include',
                    edge: minEdge,
                    message: `Included edge ${minEdge.from}-${minEdge.to} (weight: ${minEdge.weight}) in MST`
                });
                
                inMST.add(minEdge.to);
                
                // Add edges from the newly added node
                const newEdges = edges.filter(edge => 
                    edge.from === minEdge.to && !inMST.has(edge.to)
                );
                candidateEdges.push(...newEdges);
            } else {
                steps.push({
                    action: 'reject',
                    edge: minEdge,
                    message: `Rejected edge ${minEdge.from}-${minEdge.to} (already in MST)`
                });
            }
        }
        
        steps.push({
            action: 'complete',
            message: 'Minimum Spanning Tree complete'
        });
        
        algorithmState.steps = steps;
    }

    function executeNextStep() {
        if (algorithmState.currentStepIndex >= algorithmState.steps.length - 1) {
            algorithmComplete();
            return;
        }
        
        // Save current state to history before making changes
        saveCurrentStateToHistory();
        
        algorithmState.currentStepIndex++;
        const step = algorithmState.steps[algorithmState.currentStepIndex];
        
        // Update visualization based on step
        applyStepVisualization(step);
        
        // Update UI
        graph.currentStep = algorithmState.currentStepIndex + 1;
        stepCounter.textContent = `${graph.currentStep}/${graph.totalSteps}`;
        statusMessage.textContent = step.message;
        drawGraph();
        
        // If this was the last step, complete the algorithm
        if (algorithmState.currentStepIndex === algorithmState.steps.length - 1) {
            algorithmComplete();
        }
    }

    function saveCurrentStateToHistory() {
        // Save a deep copy of the current graph state
        const stateCopy = {
            nodes: graph.nodes.map(node => ({...node})),
            edges: graph.edges.map(edge => ({...edge})),
            currentStepIndex: algorithmState.currentStepIndex
        };
        algorithmState.history.push(stateCopy);
    }

    function applyStepVisualization(step) {
        switch(step.action) {
            case 'enqueue':
            case 'push':
                step.node.color = 'queue';
                break;
            case 'dequeue':
            case 'pop':
                if (algorithmState.current) {
                    algorithmState.current.color = 'visited';
                }
                step.node.color = 'current';
                algorithmState.current = step.node;
                break;
            case 'visit':
                step.node.color = 'visited';
                if (step.edge) step.edge.color = 'visited';
                break;
            case 'discover':
                step.node.color = 'queue';
                if (step.edge) step.edge.color = 'visited';
                break;
            case 'process':
                step.node.color = 'processed';
                break;
            case 'consider':
                step.edge.color = 'current';
                break;
            case 'include':
                step.edge.color = 'included';
                // Also color the nodes
                const fromNode = graph.nodes.find(n => n.id === step.edge.from);
                const toNode = graph.nodes.find(n => n.id === step.edge.to);
                if (fromNode) fromNode.color = 'processed';
                if (toNode) toNode.color = 'processed';
                break;
            case 'reject':
                step.edge.color = 'unvisited';
                break;
        }
    }

    function prevStep() {
        if (algorithmState.history.length === 0 || algorithmState.currentStepIndex <= 0) {
            return;
        }
        
        // Restore previous state from history
        const prevState = algorithmState.history.pop();
        
        // Restore graph state
        graph.nodes = prevState.nodes.map(node => ({...node}));
        graph.edges = prevState.edges.map(edge => ({...edge}));
        
        // Update algorithm state
        algorithmState.currentStepIndex = prevState.currentStepIndex;
        graph.currentStep = algorithmState.currentStepIndex + 1;
        
        // Update UI
        stepCounter.textContent = `${graph.currentStep}/${graph.totalSteps}`;
        statusMessage.textContent = algorithmState.steps[algorithmState.currentStepIndex].message;
        
        drawGraph();
        
        // If we're at the first step, disable previous button
        if (algorithmState.currentStepIndex <= 0) {
            prevStepBtn.disabled = true;
        }
    }

    function nextStep() {
        if (algorithmState.currentStepIndex >= algorithmState.steps.length - 1) {
            return;
        }
        
        executeNextStep();
    }

    function pauseAlgorithm() {
        clearInterval(graph.animationInterval);
        graph.isAnimationRunning = false;
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        prevStepBtn.disabled = false;
        nextStepBtn.disabled = false;
        resetBtn.disabled = false;
        statusMessage.textContent = 'Algorithm paused';
    }

    function algorithmComplete() {
        clearInterval(graph.animationInterval);
        graph.isAnimationRunning = false;
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        prevStepBtn.disabled = false;
        nextStepBtn.disabled = false;
        resetBtn.disabled = false;
        statusMessage.textContent = 'Algorithm completed';
    }

    function resetAlgorithm() {
        clearInterval(graph.animationInterval);
        resetVisualization();
        graph.currentStep = 0;
        stepCounter.textContent = '0/0';
        statusMessage.textContent = 'Algorithm reset';
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        prevStepBtn.disabled = true;
        nextStepBtn.disabled = true;
        resetBtn.disabled = false;
        algorithmState.history = [];
    }

    function resetVisualization() {
        graph.nodes.forEach(node => {
            node.color = 'unvisited';
        });
        graph.edges.forEach(edge => {
            edge.color = 'unvisited';
        });
        drawGraph();
    }

    function updateSpeed() {
        graph.animationSpeed = parseInt(speedSlider.value);
        if (graph.isAnimationRunning) {
            clearInterval(graph.animationInterval);
            const speed = 1100 - (graph.animationSpeed * 100);
            graph.animationInterval = setInterval(executeNextStep, speed);
        }
    }

    function clearGraph() {
        if (confirm('Are you sure you want to clear the entire graph?')) {
            graph.nodes = [];
            graph.edges = [];
            graph.nextNodeId = 1;
            graph.currentStep = 0;
            stepCounter.textContent = '0/0';
            resetVisualization();
            updateCounts();
            statusMessage.textContent = 'Graph cleared';
        }
    }

    function generateRandomGraph() {
        // Only show confirmation if graph is not empty
        if (graph.nodes.length > 0) {
            if (!confirm('This will clear the current graph. Generate random graph?')) {
                return;
            }
        }
        
        clearGraph(false); // Don't show confirmation again
        
        // Generate 5-10 random nodes
        const nodeCount = Math.floor(Math.random() * 6) + 5;
        for (let i = 0; i < nodeCount; i++) {
            const x = 50 + Math.random() * (canvasWidth - 100);
            const y = 50 + Math.random() * (canvasHeight - 100);
            addNode(x, y);
        }
        
        // Generate random edges (about 1.5 times the number of nodes)
        const edgeCount = Math.floor(nodeCount * 1.5);
        for (let i = 0; i < edgeCount; i++) {
            const fromIndex = Math.floor(Math.random() * graph.nodes.length);
            const toIndex = Math.floor(Math.random() * graph.nodes.length);
            
            if (fromIndex !== toIndex) {
                const fromNode = graph.nodes[fromIndex];
                const toNode = graph.nodes[toIndex];
                addEdge(fromNode, toNode);
            }
        }
        
        statusMessage.textContent = `Generated random graph with ${nodeCount} nodes and ${edgeCount} edges`;
    }

    // Window resize handling
    window.addEventListener('resize', handleResize);

    function handleResize() {
        canvasWidth = graphCanvas.width = graphCanvas.offsetWidth;
        drawGraph();
    }

    // Initialize
    updateAlgorithmInfo();
    updateCounts();
    drawGraph();
});