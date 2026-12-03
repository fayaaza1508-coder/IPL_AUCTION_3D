import express from 'express';
import http from 'http';
import path from 'path';
import { Server, Socket } from 'socket.io';
import cors from 'cors';
import { RoomManager } from './engine/RoomManager';
import { FRANCHISES, ALL_VERIFIED_PLAYERS, FranchiseId, ArenaLayoutType, AuctionMode } from '@auction/shared';
import { getVerifiedPlayerPortrait } from './services/portraitService';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// Serve Client static build if exists
const clientDistPath = path.resolve(__dirname, '../../client/dist');
app.use(express.static(clientDistPath));

const roomManager = RoomManager.getInstance();

// Auto-seed an active main arena room
const defaultRoom = roomManager.createRoom(
  'Grand IPL Mega Auction Arena',
  'host_admin',
  'MEGA_AUCTION',
  'REFERENCE_343',
  (roomId, state) => {
    io.to(roomId).emit('room_state_update', state);
  },
  (roomId, eventName, data) => {
    io.to(roomId).emit('auction_event', { event: eventName, data });
  }
);

// Pre-warm first 6 marquee player portraits asynchronously on startup
(async () => {
  for (let i = 0; i < 6; i++) {
    const p = ALL_VERIFIED_PLAYERS[i];
    if (p) {
      getVerifiedPlayerPortrait(p).catch(() => {});
    }
  }
})();

// REST API Endpoints
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: Date.now() });
});

// Verified Cricket Player Portrait Proxy (cached Wikimedia Commons portraits, zero stadium photos)
app.get('/api/portrait/:playerId', async (req, res) => {
  const player = ALL_VERIFIED_PLAYERS.find((p) => p.id === req.params.playerId);
  if (!player) {
    return res.status(404).end();
  }
  const portrait = await getVerifiedPlayerPortrait(player);
  if (!portrait) {
    return res.status(404).end();
  }
  res.setHeader('Content-Type', portrait.contentType);
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.send(portrait.buffer);
});

app.get('/api/franchises', (req, res) => {
  res.json({ franchises: FRANCHISES });
});

app.get('/api/players', (req, res) => {
  const { query, role, tier, nationality, limit = 50, offset = 0 } = req.query;
  let filtered = [...ALL_VERIFIED_PLAYERS];

  if (query && typeof query === 'string') {
    const q = query.toLowerCase();
    filtered = filtered.filter((p) => p.name.toLowerCase().includes(q) || p.knownAliases?.some(a => a.toLowerCase().includes(q)));
  }

  if (role && typeof role === 'string') {
    filtered = filtered.filter((p) => p.role === role);
  }

  if (tier && typeof tier === 'string') {
    filtered = filtered.filter((p) => p.tier === tier);
  }

  if (nationality && typeof nationality === 'string') {
    filtered = filtered.filter((p) => p.nationality.toLowerCase() === nationality.toLowerCase());
  }

  const paginated = filtered.slice(Number(offset), Number(offset) + Number(limit));
  res.json({
    total: filtered.length,
    count: paginated.length,
    offset: Number(offset),
    limit: Number(limit),
    players: paginated
  });
});

app.get('/api/rooms', (req, res) => {
  res.json({ rooms: roomManager.getAllRooms() });
});

app.get('/api/rooms/:roomId', (req, res) => {
  const engine = roomManager.getRoom(req.params.roomId);
  if (!engine) {
    return res.status(404).json({ error: 'Room not found' });
  }
  res.json({ state: engine.state });
});

app.post('/api/rooms', (req, res) => {
  const { roomName, hostUserId, mode = 'MEGA_AUCTION', layout = 'REFERENCE_343', config } = req.body;
  const engine = roomManager.createRoom(
    roomName || 'Custom IPL Arena',
    hostUserId || 'host_admin',
    mode as AuctionMode,
    layout as ArenaLayoutType,
    (roomId, state) => {
      io.to(roomId).emit('room_state_update', state);
    },
    (roomId, eventName, data) => {
      io.to(roomId).emit('auction_event', { event: eventName, data });
    },
    config
  );
  res.json({ roomId: engine.state.roomId, state: engine.state });
});

// Real-Time Multiplayer WebSocket Engine
io.on('connection', (socket: Socket) => {
  socket.on('join_room', ({ roomId, franchiseId, userName, userId }) => {
    const targetRoomId = roomId || defaultRoom.state.roomId;
    const engine = roomManager.getRoom(targetRoomId);

    if (!engine) {
      socket.emit('error_message', { message: 'Room not found. Check room code or create a new room.' });
      return;
    }

    socket.join(targetRoomId);
    socket.data.roomId = targetRoomId;
    socket.data.userId = userId;

    engine.registerParticipant(userId, userName || 'Player');

    if (franchiseId && userId) {
      const assignRes = engine.assignUserToFranchise(franchiseId as FranchiseId, userId, userName || 'Player');
      if (!assignRes.success && assignRes.error) {
        socket.emit('bid_rejected', { error: assignRes.error });
      }
    }

    socket.emit('room_state_update', engine.state);
  });

  socket.on('select_franchise', ({ roomId, franchiseId, userName, userId }) => {
    const targetRoomId = roomId || socket.data.roomId || defaultRoom.state.roomId;
    const engine = roomManager.getRoom(targetRoomId);
    if (!engine) return;

    const result = engine.assignUserToFranchise(
      franchiseId as FranchiseId,
      userId || socket.data.userId,
      userName || 'Player'
    );
    if (!result.success) {
      socket.emit('bid_rejected', { error: result.error });
    }
  });

  socket.on('place_bid', ({ roomId, franchiseId, requestedAmount, userId }) => {
    const targetRoomId = roomId || socket.data.roomId || defaultRoom.state.roomId;
    const engine = roomManager.getRoom(targetRoomId);
    if (!engine) return;

    const result = engine.placeBid(
      franchiseId as FranchiseId,
      requestedAmount,
      userId || socket.data.userId
    );
    if (!result.success) {
      socket.emit('bid_rejected', { error: result.error });
    }
  });

  socket.on('start_auction', ({ roomId, userId }) => {
    const targetRoomId = roomId || socket.data.roomId || defaultRoom.state.roomId;
    const engine = roomManager.getRoom(targetRoomId);
    if (engine) {
      const res = engine.startAuction(userId || socket.data.userId);
      if (!res.success && res.error) {
        socket.emit('bid_rejected', { error: res.error });
      }
    }
  });

  socket.on('change_layout', ({ roomId, layout }) => {
    const targetRoomId = roomId || socket.data.roomId || defaultRoom.state.roomId;
    const engine = roomManager.getRoom(targetRoomId);
    if (engine) {
      engine.changeLayout(layout as ArenaLayoutType);
    }
  });

  socket.on('toggle_pause', ({ roomId }) => {
    const targetRoomId = roomId || socket.data.roomId || defaultRoom.state.roomId;
    const engine = roomManager.getRoom(targetRoomId);
    if (engine) {
      engine.togglePause();
    }
  });

  socket.on('update_config', ({ roomId, config }) => {
    const targetRoomId = roomId || socket.data.roomId || defaultRoom.state.roomId;
    const engine = roomManager.getRoom(targetRoomId);
    if (engine && config && engine.state.status === 'WAITING') {
      engine.updateConfig(config);
    }
  });

  socket.on('restore_state', ({ roomId, savedState }) => {
    const targetRoomId = roomId || socket.data.roomId || defaultRoom.state.roomId;
    const engine = roomManager.getRoom(targetRoomId);
    if (engine && savedState) {
      engine.restoreFromSavedState(savedState);
    }
  });

  socket.on('reset_auction', ({ roomId, config }) => {
    const targetRoomId = roomId || socket.data.roomId || defaultRoom.state.roomId;
    const engine = roomManager.getRoom(targetRoomId);
    if (engine) {
      engine.resetAuction(config);
    }
  });

  socket.on('send_chat', ({ roomId, sender, message }) => {
    const targetRoomId = roomId || socket.data.roomId || defaultRoom.state.roomId;
    io.to(targetRoomId).emit('chat_broadcast', {
      id: Math.random().toString(36).substring(2, 9),
      sender,
      message,
      timestamp: Date.now()
    });
  });

  socket.on('disconnect', () => {
    const roomId = socket.data.roomId;
    const userId = socket.data.userId;
    if (roomId && userId) {
      const engine = roomManager.getRoom(roomId);
      if (engine) {
        engine.setParticipantConnected(userId, false);
      }
    }
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(clientDistPath, 'index.html'));
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`[IPL Auction Server] Running on http://localhost:${PORT}`);
});
