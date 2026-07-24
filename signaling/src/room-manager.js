export class RoomManager {
  constructor(maxPeers = 2) {
    this.maxPeers = maxPeers;
    this.rooms = new Map();
  }

  join(roomId, socket) {
    const peers = this.rooms.get(roomId) ?? [];
    if (peers.length >= this.maxPeers) return null;
    peers.push(socket);
    this.rooms.set(roomId, peers);
    return { role: peers.length === 1 ? 'caller' : 'callee', peerCount: peers.length };
  }

  peersFor(roomId, socket) {
    return (this.rooms.get(roomId) ?? []).filter((peer) => peer !== socket);
  }

  leave(roomId, socket) {
    const peers = (this.rooms.get(roomId) ?? []).filter((peer) => peer !== socket);
    if (peers.length === 0) this.rooms.delete(roomId);
    else this.rooms.set(roomId, peers);
    return peers;
  }
}
