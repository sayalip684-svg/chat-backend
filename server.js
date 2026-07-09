const express = require('express');
const app = express();
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

app.use(cors());
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log(`User Connected: ${socket.id}`);

  // 1. Listen for when a user wants to enter a specific room
  socket.on("join_room", (roomName) => {
    socket.join(roomName); // 👈 This puts the user's connection into a private socket room
    console.log(`User ${socket.id} joined room: ${roomName}`);
  });

  // 2. Modify the message listener
  socket.on("send_message", (data) => {
    // 👈 Instead of broadcasting to EVERYONE, we target ONLY the specified room
    socket.to(data.room_id).emit("receive_message", data);
  });

  socket.on("disconnect", () => {
    console.log("User Disconnected", socket.id);
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`SERVER RUNNING ON PORT ${PORT}`);
});