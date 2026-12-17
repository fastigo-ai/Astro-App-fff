import { useEffect, useRef } from 'react';
import { api, baseURL } from '~/shared/api';

export interface MobileWsEvent {
  type: string;
  roomId?: string;
  data?: any;
  timestamp?: string;
}

export function useRealtimeChat(
  rooms: string[],
  onEvent: (event: MobileWsEvent) => void
) {
  const authHeader = String(api.defaults?.headers?.common?.Authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;
  const roomsKey = rooms.filter(Boolean).join('|');

  useEffect(() => {
    const activeRooms = rooms.filter(Boolean);
    if (activeRooms.length === 0) return;

    const httpBase = String(baseURL || 'http://10.0.2.2:8000').replace(/\/api\/v1\/?$/, '');
    const wsBase = httpBase.replace(/^http/, 'ws');
    const wsUrl = `${wsBase}/ws/chat${token ? `?token=${encodeURIComponent(token)}` : ''}`;

    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let closedByCleanup = false;

    const connect = () => {
      try {
        ws = new WebSocket(wsUrl);
        ws.onopen = () => {
          activeRooms.forEach((roomId) => {
            ws?.send(JSON.stringify({ type: 'JOIN_ROOM', roomId }));
          });
        };
        ws.onmessage = (evt) => {
          try {
            const parsed = JSON.parse(evt.data);
            onEventRef.current(parsed);
          } catch {}
        };
        ws.onclose = () => {
          if (!closedByCleanup) {
            reconnectTimer = setTimeout(connect, 4000);
          }
        };
        ws.onerror = () => {};
      } catch {}
    };

    connect();

    return () => {
      closedByCleanup = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      try {
        ws?.close();
      } catch {}
    };
  }, [roomsKey, token]);
}
