'use client';

import { useEffect, useRef } from 'react';
import { getApiBaseUrl } from './constants';

export interface RealtimeWsEvent {
  type: string;
  roomId?: string;
  data?: any;
  timestamp?: string;
}

export function useRealtimeSocket(
  rooms: string[],
  onEvent: (event: RealtimeWsEvent) => void
) {
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;
  const roomsKey = rooms.filter(Boolean).join('|');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('astrobaby_admin_token') || '';
    const httpBase = getApiBaseUrl().replace(/\/api\/v1\/?$/, '');
    const wsBase = httpBase.replace(/^http/, 'ws');
    const wsUrl = `${wsBase}/ws/chat${token ? `?token=${encodeURIComponent(token)}` : ''}`;

    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let closedByCleanup = false;
    const activeRooms = rooms.filter(Boolean);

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
  }, [roomsKey]);
}
