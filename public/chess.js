/* display board, controls for games */
//import module?
const ChessRules = require("./chessRules");

const board = document.getElementById("board");
const status = document.getElementById("status");
const message = document.getElementById("message");
const mode = new URLSearchParams(location.search).get("mode");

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

/*
let gameBoard = initialBoard.map(row => [...row]);
let player_color = null;
let selectedSquare = null;
let turn = 'white';*/
let game = ChessRules.initial();
let selected = null;
let myColor = "w";
let waiting = false;
let ended = false;
let socket = null;

function getValidMoves(row, col) {
    //return array of valid moves for piece on square
}

function move(fromRow, fromCol, toRow, toCol) {
    //check validity of move based on piece

    const piece = gameBoard[fromRow][fromCol];
    if(!piece) return false;

    // Only move a piece belonging to the current player.
    const pieceColor = piece[0] === "w" ? "white" : "black";
    if (pieceColor !== turn) return false;

    const target = gameBoard[toRow][toCol];
    if (target && target[0] === piece[0]) return false; // Can't capture own piece

    gameBoard[toRow][toCol] = piece;
    gameBoard[fromRow][fromCol] = null;
    
    turn = turn === 'white' ? 'black' : 'white';
    turnElement.textContent = `${turn === 'white' ? 'White' : 'Black'}'s Turn`;

    renderPieces();
    return true;
}

function renderPieces() {
    board.querySelectorAll('.square').forEach(square => {
        const row = Number(square.dataset.row); //when need this?
        const col = Number(square.dataset.col);
        const piece = gameBoard[row][col];
        const image = square.querySelector('img');

        if (!piece) {
            image.removeAttribute('src');
            image.alt = '';
            return;
        }

        const color = piece[0] === 'w' ? 'white' : 'black';
        image.src = `./images/${color}/${pieceNames[piece[1]]}.svg`;
        image.alt = `${color} ${pieceNames[piece[1]]}`;
    });
}

//draw chess board
//index like array
//just put a-h and 1-8 on the side, not in the squares themselves
//CHECK - WANT TO USE DIVS
function drawBoard() {
    board.innerHTML = "";

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const square = document.createElement('div');
            const piece = game.b[row][col];

            square.className = "square " + ((row + col) % 2 ? "dark" : "light");
            square.textContent = piece ? pieces[piece] : "";

            if (selected && selected[0] === row && selected[1] === col) {
                square.classList.add("selected");
            } //why is this here?

            square.onclick = () => clickSquare(row, col);
            board.appendChild(square);
        }
    }

    if (!ended) status.textContent = ChessRules.status(game).text;
}

//select piece or move selected piece to a square
function clickSquare(row, col) {
    if (ended || waiting || game.turn !== myColor) return;

    const piece = game.b[row][col];

    if (selected) {
        const move = ChessRules.legal(game).find(item =>
            item.from[0] === selected[0] &&
            item.from[1] === selected[1] &&
            item.to[0] === row &&
            item.to[1] === col
        );

        if (move) {
            makeMove(move);
            return;
        }
    }

    selected = piece && piece[0] === myColor ? [row, col] : null;
    drawBoard();
}

//make move and send to other player, when online
function makeMove(move) {
    game = ChessRules.apply(game, move);
    selected = null;

    //ONLINE
    if (mode === "pvp" && socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "move", move }));
    }

    drawBoard();

    const result = ChessRules.status(game);

    if (result.over) {
        ended = true;
        message.textContent = result.txt;
        status.textContent = result.txt;
    } else if (mode !== "pvp" && game.turn === "b") { //computer. here, player is always white?
        setTimeout(computerMove, 400);
    }
}

//computer chooses any legal move at random
function computerMove() {
    if (ended) return;

    const moves = ChessRules.legal(game);
    if(moves.length) {
        const randMove = moves[Math.floor(Math.random() * moves.length)];
        makeMove(randomMove);
    }
}

//CONNECT TO SERVER FOR ONLINE GAMES
function connect() {
    const protocol = location.protocol === "https:" ? "wss:" : "ws:";
    const username = localStorage.getItem("chessUsername") || "Guest";

    socket = new WebSocket(
        `${protocol}//${location.host}?mode=${mode}&name=${encodeURIComponent(username)}`
    );

    socket.onmessage = event => {
        const data = JSON.parse(event.data);

        if (data.type === "waiting") {
            waiting = true;
            status.textContent = "Waiting for another player...";
        }

        if (data.type === "start") {
            waiting = false;
            myColor = data.color;
            game = ChessRules.initial();
            status.textContent = `Playing ${data.opponent}. You are ${myColor === "w" ? "White" : "Black"}.`;
            drawBoard();
        }

        if (data.type === "move") {
            game = data.state;
            selected = null;
            drawBoard();

            if (data.status.over) {
                ended = true;
                message.textContent = data.status.text;
                status.textContent = data.status.text;
            }
        }

        /*check*/
        if (data.type === "ended") {
            ended = true;
            const text = message.text;

            send(player, {type: "ended", text: text});

            send(opponent, {type: "ended", text: text});

            player.game = null;
            opponent.game = null;
        }
    };

    socket.onclose = () => {
        if (mode === "pvp" && !ended) {
            waiting = true;
            status.textContent = "Disconnected. Refresh to reconnect.";
        }
    };

    socket.onerror = () => {
        status.textContent = "Could not connect to the server.";
    };
}

//here or in server????
function resign() {
    if (ended) return;

    if (mode === "pvp" && socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "resign" }));
    }

    ended = true;
    //message.textContent = "You resigned.";
    status.textContent = message.textContent;
}

document.addEventListener("DOMContentLoaded", () => {
    //add event listeners and set up board
    document.getElementById("logout").onclick = () => {
        localStorage.removeItem("chessUsername"); //should?
        location.href = "index.html";
    };

    document.getElementById('resign').addEventListener('click', resign);

    if (mode === "pvp") {

    } else {
        status.textContent = "You are White. The computer is Black.";
    }

    drawBoard();
});