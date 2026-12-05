import { Server as HttpServer } from 'http';
import { WebSocket, WebSocketServer } from 'ws';

let wss: WebSocketServer | null = null;

export function initAstrologyWebSocket(server: HttpServer): void {
  if (wss) return;
  wss = new WebSocketServer({ server, path: '/ws/astrology' });

  wss.on('connection', (socket) => {
    socket.send(JSON.stringify({ type: 'CONNECTED', timestamp: new Date().toISOString() }));
  });

  console.log('[WebSocket] 🔮 Astrology live chat & notifications active at /ws/astrology');
}

export function broadcastAstrologyEvent(
  type: 'NEW_CONSULTATION' | 'CONSULTATION_UPDATED',
  payload: any
): void {
  if (!wss) return;
  const message = JSON.stringify({
    type,
    consultationId: payload?._id || payload?.id,
    data: payload,
    timestamp: new Date().toISOString(),
  });

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}
