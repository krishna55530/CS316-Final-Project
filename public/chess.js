/* use modules? 
    should have just one js file?
    besides server?
    need to set up account system*/


const board = document.getElementById('board');
const turnElement = document.getElementById('turn');

let player_color = null; //get from server stuff?
let selectedSquare = null;
let turn = 'white';

function getValidMoves(square) {
    //return array of valid moves for piece on square
}

function move(from, to) {
    //check validity of move based on piece
    
    turn = turn === 'white' ? 'black' : 'white';
    turnElement.textContent = `${turn === 'white' ? 'White' : 'Black'}'s Turn`;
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
    board.innerHTML = '';
    for (let row = 0; row < 8; row++) {
        const rowDiv = document.createElement('div');
        rowDiv.classList.add('row');
        board.appendChild(rowDiv); //should do this first or last?

        for (let col = 0; col < 8; col++) {
            const square = document.createElement('div');
            square.classList.add('square');
            square.classList.add((row + col) % 2 === 0 ? 'light' : 'dark'); //CHECK

            // Placeholder for piece image
            let image = document.createElement('img');
            image.classList.add('piece');
            square.appendChild(image);

            if(player_color === 'white') { //CHECK
                square.dataset.position = String.fromCharCode(97 + col) + (8 - row); // a-h and 1-8
            } else {
                square.dataset.position = String.fromCharCode(97 + (7 - col)) + (row + 1); // a-h and 1-8 flipped
            }

            rowDiv.appendChild(square);
        }
    }

    initializeGame();
}

//improve
function initializeGame() {
    // Initialize the game state, set up pieces, etc.
    const rowDivs = document.querySelectorAll('.row');
    rowDivs.forEach((rowDiv, rowIndex) => {
        const squares = rowDiv.children;
    });

    //zero is bottom row
    if(player_color === 'white') {
        rowDivs[0].squares[0].querySelector('img').src = "./images/white/rook.svg"
        rowDivs[0].squares[1].querySelector('img').src = "./images/white/knight.svg"
        rowDivs[0].squares[2].querySelector('img').src = "./images/white/bishop.svg"
        rowDivs[0].squares[3].querySelector('img').src = "./images/white/queen.svg"
        rowDivs[0].squares[4].querySelector('img').src = "./images/white/king.svg"
        rowDivs[0].squares[5].querySelector('img').src = "./images/white/bishop.svg"
        rowDivs[0].squares[6].querySelector('img').src = "./images/white/knight.svg"
        rowDivs[0].squares[7].querySelector('img').src = "./images/white/rook.svg"

        rowDivs[0].squares[0].querySelector('img').alt = "White Rook"
        rowDivs[0].squares[1].querySelector('img').alt = "White Knight"
        rowDivs[0].squares[2].querySelector('img').alt = "White Bishop"
        rowDivs[0].squares[3].querySelector('img').alt = "White Queen"
        rowDivs[0].squares[4].querySelector('img').alt = "White King"
        rowDivs[0].squares[5].querySelector('img').alt = "White Bishop"
        rowDivs[0].squares[6].querySelector('img').alt = "White Knight"
        rowDivs[0].squares[7].querySelector('img').alt = "White Rook"

        rowDivs[1].squares.forEach((square, colIndex) => {
            square.querySelector('img').src = "./images/white/pawn.svg"
            square.querySelector('img').alt = "White Pawn"
        });

        rowDivs[6].squares.forEach((square, colIndex) => {
            square.querySelector('img').src = "./images/black/pawn.svg"
            square.querySelector('img').alt = "Black Pawn"
        });

        rowDivs[7].squares[0].querySelector('img').src = "./images/black/rook.svg"
        rowDivs[7].squares[1].querySelector('img').src = "./images/black/knight.svg"
        rowDivs[7].squares[2].querySelector('img').src = "./images/black/bishop.svg"
        rowDivs[7].squares[3].querySelector('img').src = "./images/black/queen.svg"
        rowDivs[7].squares[4].querySelector('img').src = "./images/black/king.svg"
        rowDivs[7].squares[5].querySelector('img').src = "./images/black/bishop.svg"
        rowDivs[7].squares[6].querySelector('img').src = "./images/black/knight.svg"
        rowDivs[7].squares[7].querySelector('img').src = "./images/black/rook.svg"

        rowDivs[7].squares[0].querySelector('img').alt = "Black Rook"
        rowDivs[7].squares[1].querySelector('img').alt = "Black Knight"
        rowDivs[7].squares[2].querySelector('img').alt = "Black Bishop"
        rowDivs[7].squares[3].querySelector('img').alt = "Black Queen"
        rowDivs[7].squares[4].querySelector('img').alt = "Black King"
        rowDivs[7].squares[5].querySelector('img').alt = "Black Bishop"
        rowDivs[7].squares[6].querySelector('img').alt = "Black Knight"
        rowDivs[7].squares[7].querySelector('img').alt = "Black Rook"
    } else {
        rowDivs[0].squares[0].querySelector('img').src = "./images/black/rook.svg"
        rowDivs[0].squares[1].querySelector('img').src = "./images/black/knight.svg"
        rowDivs[0].squares[2].querySelector('img').src = "./images/black/bishop.svg"
        rowDivs[0].squares[3].querySelector('img').src = "./images/black/queen.svg"
        rowDivs[0].squares[4].querySelector('img').src = "./images/black/king.svg"
        rowDivs[0].squares[5].querySelector('img').src = "./images/black/bishop.svg"
        rowDivs[0].squares[6].querySelector('img').src = "./images/black/knight.svg"
        rowDivs[0].squares[7].querySelector('img').src = "./images/black/rook.svg"

        rowDivs[0].squares[0].querySelector('img').alt = "Black Rook"
        rowDivs[0].squares[1].querySelector('img').alt = "Black Knight"
        rowDivs[0].squares[2].querySelector('img').alt = "Black Bishop"
        rowDivs[0].squares[3].querySelector('img').alt = "Black Queen"
        rowDivs[0].squares[4].querySelector('img').alt = "Black King"
        rowDivs[0].squares[5].querySelector('img').alt = "Black Bishop"
        rowDivs[0].squares[6].querySelector('img').alt = "Black Knight"
        rowDivs[0].squares[7].querySelector('img').alt = "Black Rook"

        rowDivs[1].squares.forEach((square, colIndex) => {
            square.querySelector('img').src = "./images/black/pawn.svg"
            square.querySelector('img').alt = "Black Pawn"
        });

        rowDivs[6].squares.forEach((square, colIndex) => {
            square.querySelector('img').src = "./images/white/pawn.svg"
            square.querySelector('img').alt = "White Pawn"
        });

        rowDivs[7].squares[0].querySelector('img').src = "./images/white/rook.svg"
        rowDivs[7].squares[1].querySelector('img').src = "./images/white/knight.svg"
        rowDivs[7].squares[2].querySelector('img').src = "./images/white/bishop.svg"
        rowDivs[7].squares[3].querySelector('img').src = "./images/white/queen.svg"
        rowDivs[7].squares[4].querySelector('img').src = "./images/white/king.svg"
        rowDivs[7].squares[5].querySelector('img').src = "./images/white/bishop.svg"
        rowDivs[7].squares[6].querySelector('img').src = "./images/white/knight.svg"
        rowDivs[7].squares[7].querySelector('img').src = "./images/white/rook.svg"

        rowDivs[7].squares[0].querySelector('img').alt = "White Rook"
        rowDivs[7].squares[1].querySelector('img').alt = "White Knight"
        rowDivs[7].squares[2].querySelector('img').alt = "White Bishop"
        rowDivs[7].squares[3].querySelector('img').alt = "White Queen"
        rowDivs[7].squares[4].querySelector('img').alt = "White King"
        rowDivs[7].squares[5].querySelector('img').alt = "White Bishop"
        rowDivs[7].squares[6].querySelector('img').alt = "White Knight"
        rowDivs[7].squares[7].querySelector('img').alt = "White Rook"
    }
}

document.addEventListener("DOMContentLoaded", () => {
    //add event listeners and set up board
    
    renderBoard();
});