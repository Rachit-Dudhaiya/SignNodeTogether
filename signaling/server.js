import express from 'express';
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { RoomManager } from './src/room-manager.js';
import { createSignalingHandler } from './src/signaling-server.js';

const port = Number(process.env.PORT ?? 3000);
const app = express();
app.get('/health', (_request, response) => response.json({ status: 'ok' }));
const server = createServer(app);
const webSocketServer = new WebSocketServer({ server, path: '/signaling' });
const roomManager = new RoomManager(2);
webSocketServer.on('connection', createSignalingHandler(roomManager));
server.listen(port, () => console.log(`Signaling server listening on http://localhost:${port}`));
