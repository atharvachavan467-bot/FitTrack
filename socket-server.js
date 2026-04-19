const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = 3001;

// Memory for active explorers
const activeExplorers = new Map();

io.on('connection', (socket) => {
  console.log('Operative Handshake:', socket.id);

  socket.on('location-update', (data) => {
    // data: { id, latitude, longitude, ... }
    activeExplorers.set(socket.id, data);
    
    // Broadcast to all other operatives
    socket.broadcast.emit('rival-location', {
      id: socket.id,
      latitude: data.latitude,
      longitude: data.longitude
    });
  });

  socket.on('disconnect', () => {
    activeExplorers.delete(socket.id);
    console.log('Operative Logoff:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`FitTrack Socket Mesh ONLINE on port ${PORT}`);
});
