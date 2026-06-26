const express = require('express');
const http    = require('http');
const { Server } = require('socket.io');
const path    = require('path');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, { cors: { origin: '*' } });

app.use(express.static(path.join(__dirname)));

const rooms = new Map();

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code;
  do {
    code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  } while (rooms.has(code));
  return code;
}

io.on('connection', (socket) => {
  let myRoom = null;

  socket.on('create-room', ({ profile }) => {
    const code = generateCode();
    rooms.set(code, {
      players: [{ id: socket.id, profile, mark: 'X' }],
      board: Array(9).fill(''),
      turn: 'X',
    });
    myRoom = code;
    socket.join(code);
    socket.emit('room-created', { code, mark: 'X' });
  });

  socket.on('join-room', ({ code, profile }) => {
    const room = rooms.get(code.toUpperCase());
    if (!room)                  { socket.emit('room-error', 'Room not found. Check the code and try again.'); return; }
    if (room.players.length >= 2) { socket.emit('room-error', 'Room is full.'); return; }

    room.players.push({ id: socket.id, profile, mark: 'O' });
    myRoom = code.toUpperCase();
    socket.join(myRoom);

    socket.emit('room-joined', { code: myRoom, mark: 'O', opponentProfile: room.players[0].profile });
    socket.to(myRoom).emit('opponent-joined', { profile });
  });

  socket.on('make-move', ({ index }) => {
    if (!myRoom) return;
    const room = rooms.get(myRoom);
    if (!room) return;
    const player = room.players.find(p => p.id === socket.id);
    if (!player || room.turn !== player.mark || room.board[index]) return;

    room.board[index] = player.mark;
    room.turn = player.mark === 'X' ? 'O' : 'X';
    io.to(myRoom).emit('move-made', { index, mark: player.mark });
  });

  socket.on('restart-request', () => {
    if (!myRoom) return;
    const room = rooms.get(myRoom);
    if (!room || room.players.length < 2) return;
    room.board = Array(9).fill('');
    room.turn  = 'X';
    io.to(myRoom).emit('game-restarted');
  });

  socket.on('disconnect', () => {
    if (!myRoom) return;
    io.to(myRoom).emit('opponent-left');
    rooms.delete(myRoom);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
