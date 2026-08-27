import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';

interface ClientData {
  userId?: string;
  isAlive: boolean;
}

const clientDataMap = new Map<WebSocket, ClientData>();
const userSocketsMap = new Map<string, Set<WebSocket>>();

let wssInstance: WebSocketServer | null = null;

export function initWebSocketServer(server: http.Server) {
  const wss = new WebSocketServer({ server, path: '/ws' });
  wssInstance = wss;

  wss.on('connection', (ws: WebSocket) => {
    clientDataMap.set(ws, { isAlive: true });

    ws.on('pong', () => {
      const data = clientDataMap.get(ws);
      if (data) data.isAlive = true;
    });

    ws.on('message', (messageRaw: string) => {
      try {
        const data = JSON.parse(messageRaw.toString());
        
        switch (data.type) {
          case 'auth': {
            const { userId } = data;
            if (userId) {
              const currentData = clientDataMap.get(ws) || { isAlive: true };
              currentData.userId = userId;
              clientDataMap.set(ws, currentData);

              if (!userSocketsMap.has(userId)) {
                userSocketsMap.set(userId, new Set());
              }
              userSocketsMap.get(userId)!.add(ws);

              // Broadcast presence update
              broadcastOnlineUsers();
            }
            break;
          }

          case 'typing': {
            const { senderId, recipientId, isTyping } = data;
            if (recipientId) {
              broadcastToUsers([recipientId], {
                type: 'typing',
                senderId,
                recipientId,
                isTyping: Boolean(isTyping)
              });
            }
            break;
          }

          case 'ping': {
            ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
            break;
          }

          default:
            break;
        }
      } catch (err) {
        console.error('Error handling websocket message:', err);
      }
    });

    ws.on('close', () => {
      const data = clientDataMap.get(ws);
      if (data?.userId) {
        const userSockets = userSocketsMap.get(data.userId);
        if (userSockets) {
          userSockets.delete(ws);
          if (userSockets.size === 0) {
            userSocketsMap.delete(data.userId);
          }
        }
        broadcastOnlineUsers();
      }
      clientDataMap.delete(ws);
    });

    ws.on('error', (err) => {
      console.error('WebSocket client error:', err);
    });
  });

  // Heartbeat interval to clean up stale connections
  const heartbeatInterval = setInterval(() => {
    wss.clients.forEach((ws: WebSocket) => {
      const data = clientDataMap.get(ws);
      if (!data) return;

      if (!data.isAlive) {
        ws.terminate();
        return;
      }

      data.isAlive = false;
      ws.ping();
    });
  }, 30000);

  wss.on('close', () => {
    clearInterval(heartbeatInterval);
  });

  return wss;
}

export function broadcastOnlineUsers() {
  const onlineUserIds = Array.from(userSocketsMap.keys());
  broadcastAll({
    type: 'presence',
    onlineUserIds
  });
}

export function broadcastToUsers(userIds: string[], payload: any) {
  const messageStr = JSON.stringify(payload);
  userIds.forEach(userId => {
    const sockets = userSocketsMap.get(userId);
    if (sockets) {
      sockets.forEach(ws => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(messageStr);
        }
      });
    }
  });
}

export function broadcastAll(payload: any) {
  if (!wssInstance) return;
  const messageStr = JSON.stringify(payload);
  wssInstance.clients.forEach(ws => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(messageStr);
    }
  });
}
