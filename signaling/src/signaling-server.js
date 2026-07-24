import { validateClientMessage } from './message-validator.js';

export function createSignalingHandler(roomManager) {
  return (socket) => {
    let roomId = null;

    const send = (message) => {
      if (socket.readyState === 1) socket.send(JSON.stringify(message));
    };

    const leave = () => {
      if (!roomId) return;
      const remaining = roomManager.leave(roomId, socket);
      for (const peer of remaining) {
        if (peer.readyState === 1) peer.send(JSON.stringify({ type: 'peer-left', roomId }));
      }
      roomId = null;
    };

    socket.on('message', (raw) => {
      if (raw.length > 64 * 1024) return send({ type: 'error', code: 'message_too_large' });
      let message;
      try {
        message = JSON.parse(raw.toString());
      } catch {
        return send({ type: 'error', code: 'invalid_json', message: 'Message must be valid JSON' });
      }
      const error = validateClientMessage(message, roomId);
      if (error) return send({ type: 'error', code: 'invalid_message', message: error });

      if (message.type === 'join') {
        if (roomId) return send({ type: 'error', code: 'already_joined' });
        const membership = roomManager.join(message.roomId.trim(), socket);
        if (!membership) return send({ type: 'error', code: 'room_full', message: 'This room already has two peers.' });
        roomId = message.roomId.trim();
        send({ type: 'ready', roomId, ...membership });
        for (const peer of roomManager.peersFor(roomId, socket)) {
          peer.send(JSON.stringify({ type: 'peer-joined', roomId, peerCount: membership.peerCount }));
        }
        return;
      }
      if (message.type === 'leave') return leave();
      for (const peer of roomManager.peersFor(roomId, socket)) {
        const forwarded = { type: message.type, roomId };
        if (message.type === 'ice-candidate') forwarded.candidate = message.candidate;
        else forwarded.description = message.description;
        if (peer.readyState === 1) peer.send(JSON.stringify(forwarded));
      }
    });
    socket.on('close', leave);
  };
}
