document.addEventListener('DOMContentLoaded', () => {

    // --- NEW WELCOME MODAL LOGIC ---
    const modalOverlay = document.getElementById('welcome-modal-overlay');
    const startBtn = document.getElementById('start-btn');
    
    if (modalOverlay && startBtn) {
        startBtn.addEventListener('click', () => {
            modalOverlay.style.display = 'none';
        });
    }
    // --- END OF NEW MODAL LOGIC ---


    // --- 1. DATA STORAGE (using vis.js DataSets) ---
    const nodes = new vis.DataSet([]);
    const edges = new vis.DataSet([]);

    // --- 2. STATE VARIABLES ---
    let isDirected = false;

    // --- 3. GET ALL HTML ELEMENTS ---
    const vertexInput = document.getElementById('vertex-input');
    const addVertexBtn = document.getElementById('add-vertex-btn');
    
    const edgeFromInput = document.getElementById('edge-from');
    const edgeToInput = document.getElementById('edge-to');
    const addEdgeBtn = document.getElementById('add-edge-btn');
    
    const directedToggle = document.getElementById('directed-toggle');
    const toggleViewBtn = document.getElementById('toggle-view-btn');
    const resetBtn = document.getElementById('reset-btn');
    const themeToggleBtn = document.getElementById('theme-toggle-btn'); 

    const listView = document.getElementById('list-view');
    const matrixView = document.getElementById('matrix-view');
    const listContent = document.getElementById('adj-list-content');
    const matrixContent = document.getElementById('adj-matrix-content');

    const playground = document.getElementById('graph-playground');

    // --- 4. VIS.JS NETWORK INITIALIZATION ---
    const data = {
        nodes: nodes,
        edges: edges
    };
    
    const options = {
        interaction: {
            dragNodes: true,
            dragView: true
        },
        manipulation: false,
        physics: {
            solver: 'barnesHut',
            barnesHut: {
                gravitationalConstant: -3000
            }
        },
        edges: {
            arrows: {
                to: { 
                    enabled: isDirected,
                    scaleFactor: 1 
                }
            },
            smooth: {
                type: 'curvedCW',
                roundness: 0.1
            }
        },
        nodes: {
            shape: 'circle',
            font: {
                color: '#343434'
            }
        }
    };

    const network = new vis.Network(playground, data, options);


    // --- 5. EVENT LISTENERS ---
    addVertexBtn.addEventListener('click', () => {
        const vertex = vertexInput.value.trim().toUpperCase();
        if (vertex) {
            try {
                nodes.add({ id: vertex, label: vertex });
                vertexInput.value = '';
                updateTextDisplays();
            } catch (err) {
                alert(err);
            }
        } else {
            alert("Please enter a vertex name.");
        }
    });

    addEdgeBtn.addEventListener('click', () => {
        const v1 = edgeFromInput.value.trim().toUpperCase();
        const v2 = edgeToInput.value.trim().toUpperCase();
        
        if (v1 && v2) {
            if (nodes.get(v1) && nodes.get(v2)) {
                try {
                    edges.add({ from: v1, to: v2 });
                    edgeFromInput.value = '';
                    edgeToInput.value = '';
                    updateTextDisplays();
                } catch (err) {
                    alert(err);
                }
            } else {
                alert("One or both vertices not found. Please add them first.");
            }
        } else {
            alert("Please enter both 'From' and 'To' vertices.");
        }
    });

    directedToggle.addEventListener('click', () => {
        isDirected = directedToggle.checked;
        
        network.setOptions({
            edges: {
                arrows: {
                    to: { enabled: isDirected }
                },
                smooth: isDirected ? { type: 'curvedCW', roundness: 0.1 } : false
            }
        });
        
        updateTextDisplays();
    });

    toggleViewBtn.addEventListener('click', () => {
        listView.classList.toggle('hidden');
        matrixView.classList.toggle('hidden');
        if (matrixView.classList.contains('hidden')) {
            toggleViewBtn.textContent = 'Switch to Adjacency Matrix';
        } else {
            toggleViewBtn.textContent = 'Switch to Adjacency List';
        }
    });

    resetBtn.addEventListener('click', () => {
        nodes.clear();
        edges.clear();
        updateTextDisplays();
    });

    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        
        if (isDark) {
            themeToggleBtn.textContent = 'Toggle Light Mode';
        } else {
            themeToggleBtn.textContent = 'Toggle Dark Mode';
        }

        network.setOptions({
            nodes: {
                font: { color: isDark ? '#e0e0e0' : '#343434' }
            }
        });
    });

    // --- 6. DISPLAY UPDATE FUNCTIONS ---
    
    function updateTextDisplays() {
        listContent.textContent = generateAdjacencyList();
        matrixContent.innerHTML = generateAdjacencyMatrix();
    }

    function generateAdjacencyList() {
        const adjList = new Map();
        const allNodes = nodes.get({ fields: ['id'] });
        const allEdges = edges.get();

        allNodes.forEach(node => adjList.set(node.id, new Set()));

        allEdges.forEach(edge => {
            if (adjList.has(edge.from)) {
                adjList.get(edge.from).add(edge.to);
            }
            if (!isDirected && adjList.has(edge.to)) {
                adjList.get(edge.to).add(edge.from);
            }
        });
        
        let listString = "";
        const sortedNodes = allNodes.map(n => n.id).sort();

        for (const nodeId of sortedNodes) {
            const neighbors = Array.from(adjList.get(nodeId)).sort();
            listString += `${nodeId} -> [ ${neighbors.join(', ')} ]\n`;
        }
        return listString || "Graph is empty.";
    }

    function generateAdjacencyMatrix() {
        const allNodes = nodes.get({ fields: ['id'], order: 'id' }).map(n => n.id);
        const n = allNodes.length;

        if (n === 0) return "Graph is empty.";

        const connections = new Set();
        const allEdges = edges.get();
        allEdges.forEach(edge => {
            connections.add(`${edge.from}->${edge.to}`);
            if (!isDirected) {
                connections.add(`${edge.to}->${edge.from}`);
            }
        });
        
        let table = "<table>";
        table += "<tr><th>&nbsp;</th>";
        for (const node of allNodes) {
            table += `<th>${node}</th>`;
        }
        table += "</tr>";

        for (const v1 of allNodes) {
            table += `<tr><th>${v1}</th>`;
            for (const v2 of allNodes) {
                if (connections.has(`${v1}->${v2}`)) {
                    table += "<td>1</td>";
                } else {
                    table += "<td>0</td>";
                }
            }
            table += "</tr>";
        }
        table += "</table>";
        return table;
    }

    // Initial update on page load
    updateTextDisplays();
});