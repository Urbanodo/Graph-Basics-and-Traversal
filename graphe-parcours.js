// interactive_graph_json.js

const readline = require('readline');
const fs = require('fs');
const path = 'graph.json';  // Fichier de sauvegarde

// Classe Graph
class Graph {
    constructor(isDirected = false) {
        this.isDirected = isDirected;
        this.adjList = new Map();
    }

    addVertex(vertex) {
        if (!this.adjList.has(vertex)) {
            this.adjList.set(vertex, []);
        }
    }

    addEdge(v1, v2) {
        this.addVertex(v1);
        this.addVertex(v2);
        if (!this.adjList.get(v1).includes(v2)) this.adjList.get(v1).push(v2);
        if (!this.isDirected && !this.adjList.get(v2).includes(v1)) this.adjList.get(v2).push(v1);
        this.saveGraph();
    }

    removeEdge(v1, v2) {
        if (this.adjList.has(v1)) {
            this.adjList.set(v1, this.adjList.get(v1).filter(v => v !== v2));
        }
        if (!this.isDirected && this.adjList.has(v2)) {
            this.adjList.set(v2, this.adjList.get(v2).filter(v => v !== v1));
        }
        this.saveGraph();
    }

    hasEdge(v1, v2) {
        return this.adjList.has(v1) && this.adjList.get(v1).includes(v2);
    }

    printGraph() {
        console.log("\n--- Graphe ---");
        for (let [vertex, neighbors] of this.adjList.entries()) {
            console.log(`${vertex} -> ${neighbors.join(", ")}`);
        }
    }

    dfs(start) {
        const visited = new Set();
        const result = [];

        const dfsHelper = (vertex) => {
            if (!vertex || visited.has(vertex)) return;
            visited.add(vertex);
            result.push(vertex);
            for (let neighbor of this.adjList.get(vertex)) {
                dfsHelper(neighbor);
            }
        };

        dfsHelper(start);
        return result;
    }

    bfs(start) {
        const visited = new Set();
        const queue = [];
        const result = [];

        visited.add(start);
        queue.push(start);

        while (queue.length > 0) {
            const vertex = queue.shift();
            result.push(vertex);

            for (let neighbor of this.adjList.get(vertex)) {
                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    queue.push(neighbor);
                }
            }
        }

        return result;
    }

    // ---------------- Sauvegarde ----------------
    saveGraph() {
        const obj = {};
        for (let [key, neighbors] of this.adjList.entries()) {
            obj[key] = neighbors;
        }
        fs.writeFileSync(path, JSON.stringify({
            isDirected: this.isDirected,
            adjList: obj
        }, null, 2));
    }

    // Charger depuis le fichier JSON
    loadGraph() {
        if (fs.existsSync(path)) {
            const data = JSON.parse(fs.readFileSync(path, 'utf8'));
            this.isDirected = data.isDirected;
            this.adjList = new Map();
            for (let key in data.adjList) {
                this.adjList.set(key, data.adjList[key]);
            }
        } else {
            // Graphe prérempli initial
            this.addEdge("A", "B");
            this.addEdge("A", "C");
            this.addEdge("B", "D");
            this.addEdge("C", "D");
            this.addEdge("D", "E");
            this.saveGraph();
        }
    }
}

// ---------------- Interface ----------------
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const graph = new Graph(false);
graph.loadGraph();  // Charger graphe depuis JSON ou créer prérempli

function showMenu() {
    console.log("\n--- Gestion Graphe (avec sauvegarde) ---");
    console.log("1. Ajouter une arête");
    console.log("2. Supprimer une arête");
    console.log("3. Vérifier l'existence d'une arête");
    console.log("4. Afficher le graphe");
    console.log("5. DFS depuis un sommet");
    console.log("6. BFS depuis un sommet");
    console.log("7. Quitter");

    rl.question("Choisissez une option : ", choice => handleChoice(choice));
}

function handleChoice(choice) {
    switch (choice) {
        case '1':
            rl.question("Sommet 1 : ", v1 => {
                rl.question("Sommet 2 : ", v2 => {
                    graph.addEdge(v1, v2);
                    console.log(`Arête ajoutée : ${v1} - ${v2}`);
                    showMenu();
                });
            });
            break;
        case '2':
            rl.question("Sommet 1 : ", v1 => {
                rl.question("Sommet 2 : ", v2 => {
                    graph.removeEdge(v1, v2);
                    console.log(`Arête supprimée : ${v1} - ${v2}`);
                    showMenu();
                });
            });
            break;
        case '3':
            rl.question("Sommet 1 : ", v1 => {
                rl.question("Sommet 2 : ", v2 => {
                    if (graph.hasEdge(v1, v2)) {
                        console.log(`L'arête ${v1} - ${v2} existe.`);
                    } else {
                        console.log(`L'arête ${v1} - ${v2} n'existe pas.`);
                    }
                    showMenu();
                });
            });
            break;
        case '4':
            graph.printGraph();
            showMenu();
            break;
        case '5':
            rl.question("Sommet de départ : ", start => {
                const result = graph.dfs(start);
                console.log("DFS :", result.join(" -> "));
                showMenu();
            });
            break;
        case '6':
            rl.question("Sommet de départ : ", start => {
                const result = graph.bfs(start);
                console.log("BFS :", result.join(" -> "));
                showMenu();
            });
            break;
        case '7':
            console.log("Au revoir !");
            rl.close();
            break;
        default:
            console.log("Option invalide.");
            showMenu();
            break;
    }
}

// Lancer le menu
console.log("Graphe chargé depuis graph.json (ou prérempli si fichier inexistant).");
showMenu();
