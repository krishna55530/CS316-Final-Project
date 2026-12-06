const board = document.getElementById('board');
const turn = document.getElementById('turn');
const squares = document.querySelectorAll('.square');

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

let board = [];
let selectedSquare = null;
let turn = 'white';

document.addEventListener("DOMContentLoaded", () => {
    //add event listener and set up board
    
});