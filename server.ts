import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocket, WebSocketServer } from 'ws';
import {
  sanitizeChatText,
  sanitizeDisplayName,
  type EphemeralChatMessage,
  type RoomParticipant,
} from './src/utils/studyRoomLogic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

interface ClientMeta {
  clientId: string;
  inRoom: boolean;
  participant: RoomParticipant | null;
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);

  // Ephemeral in-memory room state (no DB/file persistence for chat messages)
  const sockets = new Map<WebSocket, ClientMeta>();
  const wss = new WebSocketServer({ server, path: '/ws/study-room' });

  function getActiveParticipants(): RoomParticipant[] {
    const list: RoomParticipant[] = [];
    for (const meta of sockets.values()) {
      if (meta.inRoom && meta.participant) {
        list.push(meta.participant);
      }
    }
    return list;
  }

  function broadcastPresence() {
    const participants = getActiveParticipants();
    const payload = JSON.stringify({
      type: 'room:presence',
      count: participants.length,
      participants,
    });
    for (const ws of sockets.keys()) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(payload);
      }
    }
  }

  function broadcastToRoom(payloadObj: Record<string, unknown>, excludeClientId?: string) {
    const payload = JSON.stringify(payloadObj);
    for (const [ws, meta] of sockets.entries()) {
      if (
        meta.inRoom &&
        ws.readyState === WebSocket.OPEN &&
        (!excludeClientId || meta.clientId !== excludeClientId)
      ) {
        ws.send(payload);
      }
    }
  }

  function sendToClient(targetClientId: string, payloadObj: Record<string, unknown>) {
    const payload = JSON.stringify(payloadObj);
    for (const [ws, meta] of sockets.entries()) {
      if (meta.inRoom && meta.clientId === targetClientId && ws.readyState === WebSocket.OPEN) {
        ws.send(payload);
        break;
      }
    }
  }

  wss.on('connection', (ws) => {
    const clientId = `peer_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    sockets.set(ws, { clientId, inRoom: false, participant: null });

    // Send initial identity and live lobby count
    const participants = getActiveParticipants();
    ws.send(
      JSON.stringify({
        type: 'session:ready',
        clientId,
        count: participants.length,
        participants,
      })
    );

    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }

      const meta = sockets.get(ws);
      if (!meta) return;

      switch (msg.type) {
        case 'room:join': {
          const name = sanitizeDisplayName(typeof msg.name === 'string' ? msg.name : undefined);
          const photoURL =
            typeof msg.photoURL === 'string' && msg.photoURL.startsWith('https://')
              ? msg.photoURL.slice(0, 500)
              : undefined;
          meta.inRoom = true;
          meta.participant = {
            id: meta.clientId,
            name,
            photoURL,
            isMicOn: false,
            isSpeaking: false,
          };
          broadcastPresence();
          broadcastToRoom(
            {
              type: 'room:peer-joined',
              participant: meta.participant,
            },
            meta.clientId
          );
          break;
        }

        case 'room:leave': {
          if (meta.inRoom) {
            const leftId = meta.clientId;
            meta.inRoom = false;
            meta.participant = null;
            broadcastPresence();
            broadcastToRoom({ type: 'room:peer-left', peerId: leftId });
          }
          break;
        }

        case 'chat:send': {
          if (!meta.inRoom || !meta.participant) return;
          const text = sanitizeChatText(typeof msg.text === 'string' ? msg.text : '');
          if (!text) return;
          const chatMessage: EphemeralChatMessage = {
            id: `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
            senderId: meta.clientId,
            senderName: meta.participant.name,
            text,
            sentAtMs: Date.now(),
          };
          // Broadcast ephemeral message only to currently joined clients (not stored)
          broadcastToRoom({
            type: 'chat:message',
            message: chatMessage,
          });
          break;
        }

        case 'voice:state': {
          if (!meta.inRoom || !meta.participant) return;
          meta.participant = {
            ...meta.participant,
            isMicOn: Boolean(msg.isMicOn),
            isSpeaking: Boolean(msg.isMicOn) && Boolean(msg.isSpeaking),
          };
          broadcastPresence();
          break;
        }

        case 'voice:signal': {
          if (!meta.inRoom) return;
          const targetId = typeof msg.targetId === 'string' ? msg.targetId : '';
          if (!targetId) return;
          sendToClient(targetId, {
            type: 'voice:signal',
            fromId: meta.clientId,
            signal: msg.signal,
          });
          break;
        }
      }
    });

    ws.on('close', () => {
      const meta = sockets.get(ws);
      const wasInRoom = meta?.inRoom;
      const leftId = meta?.clientId;
      sockets.delete(ws);
      if (wasInRoom && leftId) {
        broadcastPresence();
        broadcastToRoom({ type: 'room:peer-left', peerId: leftId });
      }
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Shewchra server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
