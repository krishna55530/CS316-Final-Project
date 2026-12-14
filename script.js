/* OLD */
/*
//Create a "url" variable for our site's url
let url = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host; //websocket url same as website?

var output = document.getElementById("message");

var game_area = document.getElementById("g_area");
let change_seen = false;
let players = [];
//Can put references to WebSocket in a function, so it only runs if/when PvP game is being played
//OR can use modules (lecture 20) to hold game logic, and have two different .js
//    files for computer battle without a websocket, & one for PvP with a websocket
let websocket = new WebSocket(url);

websocket.onmessage = (event) => {
   //Define what the websocket does when it gets a message
   const msg = JSON.parse(event.data);

   if (msg.type === "move") {
      //move piece
      move(msg.from.row, msg.from.col, msg.to.row, msg.to.col);
   } else if (msg.type === "resign") {
      resign(msg.player);
   } else if (msg.type === "status") {
      //handle 2 players or only 1 player avai;bale
      if(msg.players >= 2) {
         game_area.classList.remove("game");
         output.textContent = "";
      } else {
         game_area.classList.add("game");
         output.textContent = "Waiting...";
      }
   }
};

export function startGame(mode) {
    if (mode === "pvp") {
        startMultiplayerGame();
    } else if (mode === "pve") {
        startComputerGame();
    }
}

//game logic functions
function move(fromRow, fromCol, toRow, toCol) {

}

function resign(player) {

}

function user_click(b_id, curr_player=true) {
   //Only make a change if no other change is in progress,
   //    or if the site is not properly connected
   if(change_seen || !(websocket.readyState === WebSocket.OPEN)) { //why not !==   ??
      return;
   }

   change_seen = true;
   let class_choice = curr_player == true ? "clicked" : "opp_clicked";

   b_id.classList.add(class_choice);
   if (curr_player) {
      //Send a message for every player action, reporting what action they take
      //If the game is not always multiplayer, modify the conditional to only
      //    run this report-to-socket statement when it is a PvP game
      websocket.send(JSON.stringify({type: "click", id: b_id.id}));
   }
   setTimeout(() => click_done(b_id, class_choice), 2000);
}*/