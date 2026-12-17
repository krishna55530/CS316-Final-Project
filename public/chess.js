/* display board, controls for games */
//import module?
//const ChessRules = require("./chessRules");

const board = document.getElementById("board");
const status = document.getElementById("status");
const message = document.getElementById("message");
const mode = new URLSearchParams(location.search).get("mode") || "pve"; //default computer

const pieces = {
    'bR': '\u265C', // ♜ Black Rook
    'bN': '\u265E', // ♞ Black Knight
    'bB': '\u265D', // ♝ Black Bishop
    'bQ': '\u265B', // ♛ Black Queen
    'bK': '\u265A', // ♚ Black King
    'bP': '\u265F', // ♟ Black Pawn
    'wR': '\u2656', // ♖ White Rook
    'wN': '\u2658', // ♘ White Knight
    'wB': '\u2657', // ♗ White Bishop
    'wQ': '\u2655', // ♕ White Queen
    'wK': '\u2654', // ♔ White King
    'wP': '\u2659'  // ♙ White Pawn
};

let game = ChessRules.initial();
let selected = null;
let myColor = "w";
let waiting = (mode === "pvp");
let ended = false;
let socket = null;
let winReported = false;

//draw chess board
//index like array
/* SWITCH from divs to buttons */
function drawBoard() {
    board.innerHTML = "";

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const square = document.createElement('button');
            const piece = game.b[row][col];

            square.className = "square " + ((row + col) % 2 ? "dark" : "light");
            square.textContent = piece ? pieces[piece] : "";

            if (selected && selected[0] === row && selected[1] === col) {
                square.classList.add("selected");
            }

            square.disabled = ended || waiting || game.turn !== myColor;
            square.onclick = function() {
                clickSquare(row, col);
            };

            board.appendChild(square);
        }
    }

    if (!ended && !waiting) {
        status.textContent = ChessRules.status(game).text;
    }
}

//load theme
async function loadPlayerTheme() {
    const username = localStorage.getItem("chessUsername");

    if (!username) return;

    try {
        const response = await fetch(
            "/api/account/" + encodeURIComponent(username)
        );

        if (!response.ok) return;

        const data = await response.json();

        document.body.dataset.theme = data.activeTheme || "default";

    } catch (error) {
        console.error("Could not load player theme:", error);
    }
}

//select piece or move selected piece to a square
function clickSquare(row, col) {
    if (ended || waiting || game.turn !== myColor) return;

    const piece = game.b[row][col];

    if (selected) {
        const moves = ChessRules.legal(game);

        for (const move of moves) {
            if(move.from[0] === selected[0] &&
                move.from[1] === selected[1] &&
                move.to[0] === row &&
                move.to[1] === col) {

                makeMove(move);
                return;
            }
        }
    }

    if(piece && piece[0] === myColor) {
        selected = [row, col];
    } else {
        selected = null;
    }

    drawBoard();
}

//check if game over
async function finishIfOver(result) {
    if(result.over) {
        ended = true;
        message.textContent = result.text;
        status.textContent = result.text;
        drawBoard();

        //update account is person beats computer
        if (mode === "pve" &&
            result.text.includes("White wins!") &&
            !winReported) {

            winReported = true;

            const username = localStorage.getItem("chessUsername");

            try {
                const response = await fetch("/api/pve-win", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ username })
                });

                const data = await response.json();

                if (!response.ok) {
                    message.textContent += "ERROR";
                }

                message.textContent += " Your account has been updated! +15 coins.";
            } catch {
                message.textContent += " Could not update account: ";
            }
        }
    }
}

//make move and send to other player, when online
function makeMove(move) {
    //ONLINE
    if (mode === "pvp" && socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "move", move }));
    }
    if (mode === "pvp") {
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({type: "move", move: move})); //okay?
        }
        return;
    }

    game = ChessRules.apply(game, move);
    selected = null;

    drawBoard();

    finishIfOver(ChessRules.status(game));

    if (!ended && game.turn === "b") {
        setTimeout(computerMove, 800);
    }
}

//computer chooses any legal move AT RANDOM
function computerMove() {
    //if (ended) return;
    const moves = ChessRules.legal(game);

    if(moves.length === 0) {
        finishIfOver(ChessRules.status(game));
        return;
    }

    const move = moves[Math.floor(Math.random() * moves.length)];

    game = ChessRules.apply(game, move);
    drawBoard();
    finishIfOver(ChessRules.status(game));
}

//connecting to another player
function connect() {
    const protocol = location.protocol === "https:" ? "wss:" : "ws:";
    const username = localStorage.getItem("chessUsername") || "Guest";

    socket = new WebSocket(
        protocol + "//" + location.host +
        "?mode=pvp&username=" + encodeURIComponent(username)
    );

    socket.onmessage = function(event) {
        const data = JSON.parse(event.data);

        if (data.type === "waiting") {
            waiting = true;
            status.textContent = "Waiting for another player...";
            drawBoard();
        }

        if (data.type === "start") {
            waiting = false;
            myColor = data.color;
            game = ChessRules.initial();

            status.textContent = "Playing " + data.opponent;
            drawBoard();
        }

        if (data.type === "move") {
            game = data.state;
            selected = null;

            drawBoard();
            finishIfOver(data.status);
        }

        if (data.type === "ended") {
            ended = true;
            message.textContent = data.text;
            status.textContent = data.text;
            drawBoard();
        }
    };

    socket.onclose = function() {
        if (!ended) {
            waiting = true;
            status.textContent = "Disconnected. Refresh to reconnect.";
            drawBoard();
        }
    };

    socket.onerror = function() {
        status.textContent = "Could not connect to the server.";
    };
}

//here or in server????
function resign() {
    if (ended) return;

    if (mode === "pvp" && socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "resign" }));
    } else {
        ended = true;
        message.textContent = "You resigned.";
        status.textContent = "You resigned.";
        drawBoard();
    }
}

//buttons
document.getElementById("resign").onclick = resign;

document.getElementById("logout").onclick = function() {
    localStorage.removeItem("chessUsername");
    location.href = "index.html";
};

//start game
async function startGame() {
    await loadPlayerTheme();

    if (mode === "pvp") {
        connect();
    } else {
        status.textContent = "You are white. The computer is black.";
        drawBoard();
    }
}

startGame();