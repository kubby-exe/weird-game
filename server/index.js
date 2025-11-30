const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const Game = require('./game-logic');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = process.env.PORT || 3000;

// Serve static files from client directory
app.use(express.static(path.join(__dirname, '../client')));

const game = new Game(io);
game.start();

io.on('connection', (socket) => {
    console.log('New player connected:', socket.id);
    game.addPlayer(socket.id);

    socket.on('input', (input) => {
        game.handleInput(socket.id, input);
    });

    socket.on('disconnect', () => {
        console.log('Player disconnected:', socket.id);
        game.removePlayer(socket.id);
    });
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
