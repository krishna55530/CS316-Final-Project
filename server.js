const express = require('express');
const http = require('http');
//Import Websocket Server tools
const { WebSocketServer } = require("ws");
const app = express();

const web_files = express.static("public");
app.use(web_files);

//Create server for site and websockets here - CHECK
const server = http.createServer(app);
const websocket = new WebSocketServer({ server });

function broadcastStatus() {
    //This function is called on a routine basis
    //used to check/update number of devices with a websocket connection open to the server
    let players = 0;
    websocket.clients.forEach((client) => {
        if (client.readyState === 1) {
            players++;
        }
    });

    //create new attr with player for msg
    const msg = JSON.stringify({type: "status", players: players });
    websocket.clients.forEach((client) => {
        if (client.readyState === 1) { //1 means connected
            client.send(msg);
        }
    });
}

websocket.on('connection', (socket) => {
    //Create a func to control how the server handles each websocket connecting client
    broadcastStatus();

    socket.on('message', (data) => {
        //forward message from any client to all others
        websocket.clients.forEach((client) => {
            if (client !== socket && client.readyState === 1) {
                client.send(data.toString());
            }
        });
    })
    socket.on('close', broadcastStatus);
});

server.listen(process.env.PORT || 3000, function() {
    console.log("Listening on port 3000...");
});