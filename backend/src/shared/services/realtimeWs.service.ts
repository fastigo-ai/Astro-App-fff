import { Server as HttpServer, IncomingMessage } from 'http';
import jwt from 'jsonwebtoken';
import { WebSocket, WebSocketServer } from 'ws';
import { JWT_SECRET } from '../config/constants';

interface AuthenticatedClient {
  socket: WebSocket;
  phone?: string;
  role?: string;
  specialty?: string;
  rooms: Set<string>;
  isAlive: boolean;
}

let chatWss: WebSocketServer | null = null;
const clients = new Map<WebSocket, AuthenticatedClient>();
let heartbeatTimer: NodeJS.Timeout | null = null;

function subscribeStaffInboxes(client: AuthenticatedClient) {
  const role = client.role;
  if (!role || role === 'user') return;

  if (role === 'admin' || role === 'super_admin') {
    client.rooms.add('inbox:admin');
    client.rooms.add('inbox:support');
    client.rooms.add('inbox:astrologer');
    client.rooms.add('inbox:doctor:all');
  } else if (role === 'astrologer') {
    client.rooms.add('inbox:astrologer');
  } else if (role === 'doctor') {
    const spec = (client.specialty || 'general').trim().toLowerCase().replace(/\s+/g, '_');
    client.rooms.add(`inbox:doctor:${spec}`);
    client.rooms.add('inbox:doctor:all');
    client.rooms.add('inbox:support');
  }
}

function attachToken(client: AuthenticatedClient, token?: string) {
  if (!token) return;
  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    client.phone = decoded?.phone;
    client.role = decoded?.role || 'user';
    client.specialty = decoded?.specialty || '';
    subscribeStaffInboxes(client);
  } catch {
    // Invalid token — keep unauthenticated until valid AUTH message arrives
  }
}

export function initRealtimeWebSocket(server: HttpServer): void {
  if (chatWss) return;

  chatWss = new WebSocketServer({ server, path: '/ws/chat' });

  chatWss.on('connection', (socket: WebSocket, req: IncomingMessage) => {
    const client: AuthenticatedClient = {
      socket,
      rooms: new Set<string>(),
      isAlive: true,
    };
    clients.set(socket, client);

    try {
      const url = new URL(req.url || '/ws/chat', 'http://localhost');
      const token = url.searchParams.get('token') || undefined;
      attachToken(client, token);
    } catch {}

    socket.on('pong', () => {
      client.isAlive = true;
    });

    socket.on('message', (raw) => {
      try {
        const msg = JSON.parse(String(raw));
        if (!msg || typeof msg !== 'object') return;

        if (msg.type === 'AUTH' && typeof msg.token === 'string') {
          attachToken(client, msg.token);
          socket.send(
            JSON.stringify({
              type: 'AUTHENTICATED',
              role: client.role || 'guest',
              specialty: client.specialty || '',
              rooms: Array.from(client.rooms),
              timestamp: new Date().toISOString(),
            })
          );
        } else if (msg.type === 'JOIN_ROOM' && typeof msg.roomId === 'string') {
          client.rooms.add(msg.roomId);
          socket.send(
            JSON.stringify({
              type: 'ROOM_JOINED',
              roomId: msg.roomId,
              timestamp: new Date().toISOString(),
            })
          );
        } else if (msg.type === 'LEAVE_ROOM' && typeof msg.roomId === 'string') {
          client.rooms.delete(msg.roomId);
        } else if (msg.type === 'TYPING' && typeof msg.roomId === 'string') {
          emitToRoom(
            msg.roomId,
            'TYPING',
            {
              roomId: msg.roomId,
              senderPhone: client.phone,
              senderRole: client.role,
              isTyping: Boolean(msg.isTyping),
            },
            socket
          );
        }
      } catch {}
    });

    socket.on('close', () => {
      clients.delete(socket);
    });

    socket.send(
      JSON.stringify({
        type: 'CONNECTED',
        authenticated: Boolean(client.phone),
        role: client.role || 'guest',
        timestamp: new Date().toISOString(),
      })
    );
  });

  if (!heartbeatTimer) {
    heartbeatTimer = setInterval(() => {
      clients.forEach((client, sock) => {
        if (!client.isAlive) {
          clients.delete(sock);
          return sock.terminate();
        }
        client.isAlive = false;
        sock.ping();
      });
    }, 25000);
    heartbeatTimer.unref();
  }

  console.log('[WebSocket] 💬 Unified room-based chat active at /ws/chat');
}

export function emitToRoom(
  roomId: string,
  type: string,
  payload: any,
  excludeSocket?: WebSocket
): void {
  if (!chatWss) return;
  const serialized = JSON.stringify({
    type,
    roomId,
    data: payload,
    timestamp: new Date().toISOString(),
  });
  clients.forEach((client, sock) => {
    if (sock === excludeSocket) return;
    if (sock.readyState === WebSocket.OPEN && client.rooms.has(roomId)) {
      sock.send(serialized);
    }
  });
}

export function emitToInbox(inboxRoom: string, type: string, payload: any): void {
  emitToRoom(inboxRoom, type, payload);
}
