import http from 'http';
import { Server } from 'socket.io';
import app from './app';
import './db/connection';

const PORT = process.env.PORT || 3000;

// ✅ create HTTP server (instead of app.listen)
const server = http.createServer(app);

// ✅ attach socket.io
export const io = new Server(server, {
  cors: {
    origin: '*'
  }
});

// ✅ socket connection
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  const { zone_id, role } = socket.handshake.query;

  console.log(`User connected | zone: ${zone_id} | role: ${role}`);

  // 👉 zone-based rooms
  if (role === 'operator' && zone_id) {
    socket.join(`zone_${zone_id}`);
  }

  if (role === 'supervisor') {
    socket.join('all_zones');
  }

  socket.on('disconnect', () => {
    console.log('❌ Client disconnected:', socket.id);
  });
});

// ✅ start server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});