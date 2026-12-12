/* GAME STATE AND LOGIC */

/* use modules? 
    should have just one js file?
    besides server?
    need to set up account system*/


const board = document.getElementById('board');
const turnElement = document.getElementById('turn');

const initialBoard = [
    [
        "br", "bn", "bb", "bq",
        "bk", "bb", "bn", "br"
    ],
    [
        "bp", "bp", "bp", "bp",
        "bp", "bp", "bp", "bp"
    ],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [
        "wp", "wp", "wp", "wp",
        "wp", "wp", "wp", "wp"
    ],
    [
        "wr", "wn", "wb", "wq",
        "wk", "wb", "wn", "wr"
    ]
];

const pieceNames = {
    p: "pawn",
    r: "rook",
    n: "knight",
    b: "bishop",
    q: "queen",
    k: "king"
}

let gameBoard = initialBoard.map(row => [...row]);

let player_color = null; //get from server stuff?
let selectedSquare = null;
let turn = 'white';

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

//?
function resign() {
    //send resign message to server
    websocket.send(JSON.stringify({ type: 'resign' }));
}

//FLIP SO PLAYER COLOR IS CLOSER, HTML SETUP PROB?
//don't do naively. render with js here. create div ele, put span inside, piece can be text in span
//index like array
//just put a-h and 1-8 on the side, not in the squares themselves
function renderBoard() {
    board.innerHTML = "";

    for (let row = 0; row < 8; row++) {
        //const rowDiv = document.createElement('div');
        //rowDiv.classList.add('row');
        //board.appendChild(rowDiv); //should do this first or last?

        for (let col = 0; col < 8; col++) {
            const square = document.createElement('div');
            square.classList.add('square');
            square.classList.add((row + col) % 2 === 0 ? 'light' : 'dark'); //CHECK

            square.dataset.row = row;
            square.dataset.col = col;
            
            // Placeholder for piece image
            const image = document.createElement('img');
            image.classList.add('piece');

            square.appendChild(image);
            /* REPLACE LATER */
            square.addEventListener('click', () => {
                const piece = gameBoard[row][col];

                if (selectedSquare) {
                    const from = selectedSquare;
                    if (from.row === row && from.col === col) {
                        selectedSquare = null;
                        square.classList.remove('selected');
                        return;
                    }

                    if (move(from.row, from.col, row, col)) {
                        selectedSquare = null;
                        board.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
                    } else if (piece && piece[0] === (turn === 'white' ? 'w' : 'b')) {
                        board.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
                        selectedSquare = { row, col };
                        square.classList.add('selected');
                    }
                } else if (piece && piece[0] === (turn === 'white' ? 'w' : 'b')) {
                    selectedSquare = { row, col };
                    square.classList.add('selected');
                }
            });

            board.appendChild(square);
        }
    }

    //initializeGame();
    renderPieces();
}

//NEVER CALLED?
function initializeGame() {
    // Initialize the game state, set up pieces, etc.
    const rowDivs = document.querySelectorAll('.row');

    //zero is bottom row
    if(player_color === 'white') {
        rowDivs[0].children[0].querySelector('img').src = "./images/white/rook.svg"
        rowDivs[0].children[1].querySelector('img').src = "./images/white/knight.svg"
        rowDivs[0].children[2].querySelector('img').src = "./images/white/bishop.svg"
        rowDivs[0].children[3].querySelector('img').src = "./images/white/queen.svg"
        rowDivs[0].children[4].querySelector('img').src = "./images/white/king.svg"
        rowDivs[0].children[5].querySelector('img').src = "./images/white/bishop.svg"
        rowDivs[0].children[6].querySelector('img').src = "./images/white/knight.svg"
        rowDivs[0].children[7].querySelector('img').src = "./images/white/rook.svg"

        rowDivs[0].children[0].querySelector('img').alt = "White Rook"
        rowDivs[0].children[1].querySelector('img').alt = "White Knight"
        rowDivs[0].children[2].querySelector('img').alt = "White Bishop"
        rowDivs[0].children[3].querySelector('img').alt = "White Queen"
        rowDivs[0].children[4].querySelector('img').alt = "White King"
        rowDivs[0].children[5].querySelector('img').alt = "White Bishop"
        rowDivs[0].children[6].querySelector('img').alt = "White Knight"
        rowDivs[0].children[7].querySelector('img').alt = "White Rook"

        rowDivs[1].children.forEach((square, colIndex) => {
            square.querySelector('img').src = "./images/white/pawn.svg"
            square.querySelector('img').alt = "White Pawn"
        });

        rowDivs[6].children.forEach((square, colIndex) => {
            square.querySelector('img').src = "./images/black/pawn.svg"
            square.querySelector('img').alt = "Black Pawn"
        });

        rowDivs[7].children[0].querySelector('img').src = "./images/black/rook.svg"
        rowDivs[7].children[1].querySelector('img').src = "./images/black/knight.svg"
        rowDivs[7].children[2].querySelector('img').src = "./images/black/bishop.svg"
        rowDivs[7].children[3].querySelector('img').src = "./images/black/queen.svg"
        rowDivs[7].children[4].querySelector('img').src = "./images/black/king.svg"
        rowDivs[7].children[5].querySelector('img').src = "./images/black/bishop.svg"
        rowDivs[7].children[6].querySelector('img').src = "./images/black/knight.svg"
        rowDivs[7].children[7].querySelector('img').src = "./images/black/rook.svg"

        rowDivs[7].children[0].querySelector('img').alt = "Black Rook"
        rowDivs[7].children[1].querySelector('img').alt = "Black Knight"
        rowDivs[7].children[2].querySelector('img').alt = "Black Bishop"
        rowDivs[7].children[3].querySelector('img').alt = "Black Queen"
        rowDivs[7].children[4].querySelector('img').alt = "Black King"
        rowDivs[7].children[5].querySelector('img').alt = "Black Bishop"
        rowDivs[7].children[6].querySelector('img').alt = "Black Knight"
        rowDivs[7].children[7].querySelector('img').alt = "Black Rook"
    } else {
        rowDivs[0].children[0].querySelector('img').src = "./images/black/rook.svg"
        rowDivs[0].children[1].querySelector('img').src = "./images/black/knight.svg"
        rowDivs[0].children[2].querySelector('img').src = "./images/black/bishop.svg"
        rowDivs[0].children[3].querySelector('img').src = "./images/black/queen.svg"
        rowDivs[0].children[4].querySelector('img').src = "./images/black/king.svg"
        rowDivs[0].children[5].querySelector('img').src = "./images/black/bishop.svg"
        rowDivs[0].children[6].querySelector('img').src = "./images/black/knight.svg"
        rowDivs[0].children[7].querySelector('img').src = "./images/black/rook.svg"

        rowDivs[0].children[0].querySelector('img').alt = "Black Rook"
        rowDivs[0].children[1].querySelector('img').alt = "Black Knight"
        rowDivs[0].children[2].querySelector('img').alt = "Black Bishop"
        rowDivs[0].children[3].querySelector('img').alt = "Black Queen"
        rowDivs[0].children[4].querySelector('img').alt = "Black King"
        rowDivs[0].children[5].querySelector('img').alt = "Black Bishop"
        rowDivs[0].children[6].querySelector('img').alt = "Black Knight"
        rowDivs[0].children[7].querySelector('img').alt = "Black Rook"

        rowDivs[1].children.forEach((square, colIndex) => {
            square.querySelector('img').src = "./images/black/pawn.svg"
            square.querySelector('img').alt = "Black Pawn"
        });

        rowDivs[6].children.forEach((square, colIndex) => {
            square.querySelector('img').src = "./images/white/pawn.svg"
            square.querySelector('img').alt = "White Pawn"
        });

        rowDivs[7].children[0].querySelector('img').src = "./images/white/rook.svg"
        rowDivs[7].children[1].querySelector('img').src = "./images/white/knight.svg"
        rowDivs[7].children[2].querySelector('img').src = "./images/white/bishop.svg"
        rowDivs[7].children[3].querySelector('img').src = "./images/white/queen.svg"
        rowDivs[7].children[4].querySelector('img').src = "./images/white/king.svg"
        rowDivs[7].children[5].querySelector('img').src = "./images/white/bishop.svg"
        rowDivs[7].children[6].querySelector('img').src = "./images/white/knight.svg"
        rowDivs[7].children[7].querySelector('img').src = "./images/white/rook.svg"

        rowDivs[7].children[0].querySelector('img').alt = "White Rook"
        rowDivs[7].children[1].querySelector('img').alt = "White Knight"
        rowDivs[7].children[2].querySelector('img').alt = "White Bishop"
        rowDivs[7].children[3].querySelector('img').alt = "White Queen"
        rowDivs[7].children[4].querySelector('img').alt = "White King"
        rowDivs[7].children[5].querySelector('img').alt = "White Bishop"
        rowDivs[7].children[6].querySelector('img').alt = "White Knight"
        rowDivs[7].children[7].querySelector('img').alt = "White Rook"
    }
}

document.addEventListener("DOMContentLoaded", () => {
    //add event listeners and set up board
    
    renderBoard();
    turnElement.textContent = "White's Turn";

    document.getElementById('resign').addEventListener('click', () => {
        turnElement.textContent = `${turn === 'white' ? 'White' : 'Black'} resigned`;
        board.querySelectorAll('.square').forEach(square => {
            square.style.pointerEvents = 'none';
        });
    });
});