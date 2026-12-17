/* express server, json accounts, online chess games */

const express = require('express');
const http = require('http');
//const { WebSocketServer } = require("ws");
const WebSocket = require("ws");
const fs = require("fs");
const path = require("path");
const ChessRules = require("./public/chessRules.js");

const app = express();
app.use(express.json());

//app.use(express.static("public"));
app.use(express.static(path.join(__dirname, "public")));

//block public access to the json file
app.get("/users.json", (req, res) => res.status(404).end());

//Create server for site and websockets
const server = http.createServer(app);
const websockets = new WebSocket.Server({ server });
//const websockets = new WebSocketServer({server});

//user.json is longterm storage on server?
//localStorage, sessionStorage on browser?
const usersFile = path.join(__dirname, "users.json");

function readUsers() {
    return JSON.parse(fs.readFileSync(usersFile, "utf8"));
}

function writeUsers(users) {
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2)); //utf8
}

function win(username) {
    const users = readUsers();
    const key = username.toLowerCase();

    if(!users[key]) return;

    users[key].wins++;
    users[key].coins += 15;

    writeUsers(users);
}

//create account
app.post("/api/register", (req, res) => {
    const username = String(req.body.username || "").trim(); //when need?
    const password = String(req.body.password || "");

    if (!username || !password) return res.status(400).json({ error: "Please enter a username and password." });

    const users = readUsers();
    const key = username.toLowerCase();

    if(users[key]) return res.status(409).json({ error: "That username is already taken." });


    users[key] = {username,
        password,
        wins: 0,
        coins: 0,
        inventory: [],
        activeTheme: null
    };
    writeUsers(users);
    res.json({ username }); //send json response from server
});

//log in to account
app.post("/api/login", (req, res) => {
    const username = String(req.body.username || "").trim();
    const password = String(req.body.password || "");
    const user = readUsers()[username.toLowerCase()];

    if(!user || user.password !== password) {
        return res.status(401).json({ error: "Incorrect username or password." });
    }

    res.json({ username: user.username });
});

/*for other html files*/
//specific user account here instead of each of those
app.get("/api/account/:username", (req, res) => {
    const user = readUsers()[String(req.params.username).toLowerCase()];

    if (!user) return res.status(404).json({ error: "User account could not be found." });

    res.json({ username: user.username,
        wins: user.wins,
        coins: user.coins,
        inventory: user.inventory || [],
        activeTheme: user.activeTheme || null
    });
});

//dont store a leaderboard, just sort by win count
app.get("/api/leaderboard", (req, res) => {
    const users = readUsers();

    res.json(Object.values(users).map(({username, wins}) => ({username, wins}))
        .sort((a, b) => b.wins - a.wins));
});

app.post("/api/purchase", (req, res) => {
    const username = String(req.body.username || "").trim();
    const theme = String(req.body.theme || "").toLowerCase();
    const prices = { candy: 15, green: 30, neon: 60 };

    if (!prices[theme]) return res.status(400).json({ error: "Unknown theme." });

    const users = readUsers();
    const user = users[username.toLowerCase()];

    if (!user) return res.status(404).json({ error: "User account could not be found." });

    user.inventory = user.inventory || [];

    if (user.inventory.includes(theme)) return res.status(409).json({ error: "You already own this theme!" });
    if (user.coins < prices[theme]) return res.status(400).json({ error: "You do not have enough coins." });

    user.coins -= prices[theme];
    user.inventory.push(theme);

    writeUsers(users);
    res.json({ coins: user.coins, inventory: user.inventory });
});

//turn themes on and off in inventory page
app.post("/api/equip-theme", (req, res) => {
    const username = String(req.body.username || "").trim();
    const theme = String(req.body.theme || "").toLowerCase();

    const users = readUsers();
    const user = users[username.toLowerCase()];

    if (!user) {
        return res.status(404).json({
            error: "User not found."
        });
    }

    user.inventory = user.inventory || [];

    //turn off current theme
    if (theme === "default") {
        user.activeTheme = null;
    } 

    //can only turn on themes you own
    else {
        if (!user.inventory.includes(theme)) {
            return res.status(403).json({
                error: "You do not own this theme."
            });
        }

        user.activeTheme = theme;
    }

    writeUsers(users);

    res.json({
        success: true,
        activeTheme: user.activeTheme
    });
});

//update account info after winning
app.post("/api/pve-win", (req, res) => {
    const username = String(req.body.username || "").trim();

    if (!username) {
        return res.status(400).json({ error: "Username required." });
    }

    const users = readUsers();
    const key = username.toLowerCase();

    if (!users[key]) {
        return res.status(404).json({ error: "User not found." });
    }

    users[key].wins++;
    users[key].coins += 15;

    writeUsers(users);

    res.json({
        success: true,
        wins: users[key].wins,
        coins: users[key].coins
    });
});

//send message if the player is still connected
function send(player, message) {
    if (player && player.readyState === WebSocket.OPEN) {
        player.send(JSON.stringify(message));
    }
}

/*start game between two players*/
let waitingPlayer = null;

function startGame(white, black) {
    const game = {white, black, state: ChessRules.initial()};

    white.game = game;
    black.game = game;
    white.color = "w";
    black.color = "b";

    send(white, { type: "start", color: "w", opponent: black.username }); //?
    send(black, { type: "start", color: "b", opponent: white.username });
}

function endGame(game, winner, loser, winnerText, loserText) {
    if(game.finished) return;
    game.finished = true;

    win(winner.username);

    send(winner, { type: "ended", text: winnerText });
    send(loser, { type: "ended", text: loserText });

    game.white.game = null;
    game.black.game = null;
}

//handle new websocket connections
websockets.on('connection', (player, request) => {
    const url = new URL(request.url, "http://localhost");
    const mode = url.searchParams.get("mode") || "pve";
    player.username = url.searchParams.get("username") || "Anonymous";
    
    //pair players
    if (mode === "pvp") {
        if (waitingPlayer) {
            startGame(waitingPlayer, player);
            waitingPlayer = null;
        } else {
            waitingPlayer = player;
            send(player, { type: "waiting" });
        }
    } else {
        send(player, { type: "ready" });
    }

    player.on("message", data => {
        if (!player.game) return;

        let message;
        try {
            message = JSON.parse(data.toString());
        } catch {
            return;
        }

        const game = player.game;
        const opponent = player.color === "w" ? game.black : game.white;

        if (message.type === "move" && game.state.turn === player.color) {
            const move = ChessRules.legal(game.state).find(item =>
                ChessRules.same(item, message.move)
            );

            if (!move) return;

            game.state = ChessRules.apply(game.state, move);
            const update = {
                type: "move",
                state: game.state,
                status: ChessRules.status(game.state)
            };

            send(game.white, update);
            send(game.black, update);

            if (update.status.over) {
                const winner = game.state.turn === "w" ? game.black : game.white;
                const loser = winner === game.white ? game.black : game.white;
                endGame(game, winner, loser, update.status.text + " +15 coins", update.status.text);
            }
        }

        if (message.type === "resign") {
            endGame(game, opponent, player, 
                "Your opponent resigned. You win! +15 coins", 
                "You resigned."
            );
        }
    });

    player.on("close", () => {
        if (waitingPlayer === player) waitingPlayer = null;

        if (player.game) {
            const game = player.game;
            const opponent = player.color === "w" ? game.black : game.white;
            send(opponent, { type: "ended", text: "Your opponent disconnected." });
            game.white.game = null;
            game.black.game = null;
        }
    });
});

const PORT = 3000;
server.listen(PORT, () => console.log(`Chess is running at http://localhost:${PORT}`));