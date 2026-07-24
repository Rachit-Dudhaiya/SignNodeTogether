const FORWARDED_TYPES = new Set(['offer', 'answer', 'ice-candidate']);

export function validateClientMessage(message, roomId) {
  if (!message || typeof message !== 'object') return 'Message must be a JSON object';
  if (typeof message.type !== 'string') return 'Message type is required';
  if (message.type === 'join') {
    return typeof message.roomId === 'string' && message.roomId.trim().length > 0
      ? null
      : 'roomId is required';
  }
  if (message.type === 'leave') return message.roomId === roomId ? null : 'Invalid room membership';
  if (FORWARDED_TYPES.has(message.type)) {
    const payloadKey = message.type === 'ice-candidate' ? 'candidate' : 'description';
    return message.roomId === roomId && message[payloadKey] ? null : 'Invalid signaling payload';
  }
  return 'Unsupported message type';
}
