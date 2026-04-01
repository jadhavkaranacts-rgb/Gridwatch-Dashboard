import http from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken'; 
import app from './app';
import './db/connection';

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret'; 

const server = http.createServer(app);

// ✅ attach socket.io
export const io = new Server(server, {
  cors: {
    origin: '*',
    credentials: true
  }
});

// ✅ socket connection
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  // Get token from auth
  const { token } = socket.handshake.auth;
  
  console.log('Auth data received, token exists:', !!token);

  // Decode the token to get user information
  try {
    if (token) {
      // Verify and decode the token
      const decoded = jwt.verify(token, JWT_SECRET) as {
        id: number;
        role: string;
        zone_id: number;
        iat: number;
        exp: number;
      };
      
      const { role, zone_id, id } = decoded;
      
      console.log(`📋 Decoded user data: ID=${id}, Role=${role}, Zone=${zone_id}`);
      console.log(`User connected | zone: ${zone_id} | role: ${role} | socket: ${socket.id}`);

      // 👉 Join rooms based on decoded role and zone_id
      if (role === 'operator' && zone_id) {
        socket.join(`zone_${zone_id}`);
        console.log(`✅ Operator ${id} joined zone_${zone_id}`);
        
        // Send confirmation back to client
        socket.emit('joined_zone', { zone_id });
      } else if (role === 'supervisor') {
        socket.join('all_zones');
        console.log(`✅ Supervisor ${id} joined all_zones`);
        
        // Send confirmation back to client
        socket.emit('joined_all_zones');
      }
      
      // Store user info in socket data for later use
      socket.data.user = { id, role, zone_id };
    } else {
      console.warn('⚠️ No token provided during socket connection');
    }
  } catch (error) {
    console.error('❌ Error decoding token:', error);
    // Optionally disconnect the socket if token is invalid
    // socket.disconnect();
  }

  // Handle manual zone join requests (if needed)
  socket.on('join_zone', (data) => {
    console.log('📡 Client requested to join zone:', data);
    const { zone_id } = data;
    if (zone_id) {
      socket.join(`zone_${zone_id}`);
      console.log(`✅ Socket ${socket.id} manually joined zone_${zone_id}`);
      socket.emit('joined_zone', { zone_id });
    }
  });

  socket.on('join_all_zones', () => {
    console.log(`📡 Client requested to join all zones: ${socket.id}`);
    socket.join('all_zones');
    console.log(`✅ Socket ${socket.id} manually joined all_zones`);
    socket.emit('joined_all_zones');
  });

  socket.on('leave_zone', (data) => {
    console.log('📡 Client requested to leave zone:', data);
    const { zone_id } = data;
    if (zone_id) {
      socket.leave(`zone_${zone_id}`);
      console.log(`✅ Socket ${socket.id} left zone_${zone_id}`);
    }
  });

  socket.on('disconnect', () => {
    console.log('❌ Client disconnected:', socket.id);
  });
});

// ✅ start server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});