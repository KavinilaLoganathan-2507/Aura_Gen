"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  ClientToServerMessage,
  ServerToClientMessage,
} from "@auragen/shared";

export type SocketConnectionStatus =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "offline";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:5000/ws";

export function useAdaptiveSocket(
  onMessage: (message: ServerToClientMessage) => void,
) {
  const [status, setStatus] = useState<SocketConnectionStatus>("connecting");
  const [lastError, setLastError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptRef = useRef(0);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onMessageRef = useRef(onMessage);
  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    let unmounted = false;

    function connect() {
      if (unmounted) return;
      try {
        const ws = new WebSocket(WS_URL);
        wsRef.current = ws;

        ws.onopen = () => {
          if (unmounted) return;
          reconnectAttemptRef.current = 0;
          setStatus("connected");
          setLastError(null);
        };

        ws.onmessage = (event) => {
          if (unmounted) return;
          try {
            const parsed = JSON.parse(String(event.data)) as ServerToClientMessage;
            onMessageRef.current(parsed);
          } catch {
            setLastError("Received invalid WebSocket message payload.");
          }
        };

        ws.onerror = () => {
          if (unmounted) return;
          setLastError("WebSocket connection error (backend may be offline).");
        };

        ws.onclose = () => {
          if (unmounted) return;
          wsRef.current = null;
          const attempt = reconnectAttemptRef.current;
          reconnectAttemptRef.current += 1;
          const delayMs = Math.min(1000 * Math.pow(1.6, attempt), 10000);
          setStatus(attempt >= 5 ? "offline" : "reconnecting");
          reconnectTimerRef.current = setTimeout(connect, delayMs);
        };
      } catch {
        setStatus("offline");
        setLastError("Unable to initialize WebSocket connection.");
      }
    }

    connect();

    return () => {
      unmounted = true;
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, []);

  const sendMessage = useCallback((message: ClientToServerMessage): boolean => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      return false;
    }
    ws.send(JSON.stringify(message));
    return true;
  }, []);

  return {
    status,
    lastError,
    sendMessage,
  };
}
