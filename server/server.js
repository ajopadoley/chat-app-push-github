const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Serve static files from client folder
app.use(express.static(path.join(__dirname, '../client')));

const users = {};

io.on('connection', (socket) => {
    console.log('New user connected');

    // When a new user joins
    socket.on('new-user', (username) => {
        users[socket.id] = username;
        socket.broadcast.emit('user-connected', username);
        io.emit('update-users', users);
    });

    // When a user sends a message
    socket.on('send-chat-message', (message) => {
        socket.broadcast.emit('chat-message', {
            message: message,
            username: users[socket.id]
        });
    });

    // When a user disconnects
    socket.on('disconnect', () => {
        const username = users[socket.id];
        delete users[socket.id];
        socket.broadcast.emit('user-disconnected', username);
        io.emit('update-users', users);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
