//Create a "url" variable for our site's url
let url = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host; //websocket url same as website?

var output = document.getElementById("message");
var l_b = document.getElementById("l_b");
var r_b = document.getElementById("r_b");
var game_area = document.getElementById("g_area");
let change_seen = false;
//Can put references to WebSocket in a function, so it only runs if/when PvP game is being played
//OR can use modules (lecture 20) to hold game logic, and have two different .js
//    files for computer battle without a websocket, & one for PvP with a websocket
let websocket = new WebSocket(url);

websocket.onmessage = (event) => {
   //Define what the websocket does when it gets a message
   const msg = JSON.parse(event.data);
   if (msg.type === "click") {
      other_click(document.getElementById(msg.id)); //?
   } else if (msg.type === "status") {
      //handle 2 players or only 1 player avai;bale
      if(msg.players >= 2){
         game_area.classList.remove("game");
         output.textContent = "";
      } else {
         game_area.classList.add("game");
         output.textContent = "Waiting...";
      }
   }
};

//Set of three functions for handling button click functionality
//In other words, this is where the game play logic goes
//If no effect is in place, will add an effect for 2 sec, before letting the effect fade
function click_done(b_id, class_choice) {
   b_id.classList.remove(class_choice);
   change_seen = false;
}

function other_click(b_id) {
   user_click(b_id, false);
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
}