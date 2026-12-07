const board = document.getElementById('board');
const rows = document.querySelectorAll('.row');
const turn = document.getElementById('turn');
const squares = document.querySelectorAll('.square-light, .square-dark');

/*
const initialSetup = [
    ['r','n','b','q','k','b','n','r'],
    ['p','p','p','p','p','p','p','p'],
    ['','','','','','','',''],
    ['','','','','','','',''],
    ['','','','','','','',''],
    ['','','','','','','',''],
    ['P','P','P','P','P','P','P','P'],
    ['R','N','B','Q','K','B','N','R']
];
*/

// Uppercase = White, Lowercase = Black
const chessPieces = {
  'K': '&#9812;', // ♔
  'Q': '&#9813;', // ♕
  'R': '&#9814;', // ♖
  'B': '&#9815;', // ♗
  'N': '&#9816;', // ♘
  'P': '&#9817;', // ♙
  'k': '&#9818;', // ♚
  'q': '&#9819;', // ♛
  'r': '&#9820;', // ♜
  'b': '&#9821;', // ♝
  'n': '&#9822;', // ♞
  'p': '&#9823;'  // ♟
};

let player_color = null; //get from server stuff?
let selectedSquare = null;
let turn = 'white';

//correct?
function move(from, to) {
    //check validity of move based on piece
    const piece = board[from.row][from.col];
    board[to.row][to.col] = piece;
}

//FLIP SO PLAYER COLOR IS CLOSER, HTML SETUP PROB?
function renderBoard() {
    document.getElementById('A1').innerHTML = 'P';
    document.getElementById('B1').innerHTML = 'P';
    document.getElementById('C1').innerHTML = 'P';
    document.getElementById('D1').innerHTML = 'P';
    document.getElementById('E1').innerHTML = 'P';
    document.getElementById('F1').innerHTML = 'P';
    document.getElementById('G1').innerHTML = 'P';
    document.getElementById('H1').innerHTML = 'P';

    document.getElementById('A0').innerHTML = 'R';
    document.getElementById('B0').innerHTML = 'N';
    document.getElementById('C0').innerHTML = 'B';
    document.getElementById('D0').innerHTML = 'Q';
    document.getElementById('E0').innerHTML = 'K';
    document.getElementById('F0').innerHTML = 'B';
    document.getElementById('G0').innerHTML = 'N';
    document.getElementById('H0').innerHTML = 'R';

    document.getElementById('A7').innerHTML = 'r';
    document.getElementById('B7').innerHTML = 'n';
    document.getElementById('C7').innerHTML = 'b';
    document.getElementById('D7').innerHTML = 'q';
    document.getElementById('E7').innerHTML = 'k';
    document.getElementById('F7').innerHTML = 'b';
    document.getElementById('G7').innerHTML = 'n';
    document.getElementById('H7').innerHTML = 'r';

    document.getElementById('A6').innerHTML = 'p';
    document.getElementById('B6').innerHTML = 'p';
    document.getElementById('C6').innerHTML = 'p';
    document.getElementById('D6').innerHTML = 'p';
    document.getElementById('E6').innerHTML = 'p';
    document.getElementById('F6').innerHTML = 'p';
    document.getElementById('G6').innerHTML = 'p';
    document.getElementById('H6').innerHTML = 'p';
}

document.addEventListener("DOMContentLoaded", () => {
    //add event listener and set up board
    
    renderBoard();
});