const API_URL = "https://signnodetogether-api.onrender.com";
const SIGNALING_URL = "https://signnodetogether-signaling.onrender.com";
const WS_INTERPRETER_URL = "wss://signnodetogether-api.onrender.com/ws/interpreter";

const config = {
  signalingUrl: window.SIGNALLING_URL ?? SIGNALING_URL,
  interpreterUrl: window.INTERPRETER_URL ?? WS_INTERPRETER_URL,
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

const elements = Object.fromEntries(['connectionStatus', 'detailStatus', 'roomId', 'joinButton', 'leaveButton', 'cameraButton', 'micButton', 'cameraState', 'micState', 'cameraMessage', 'localVideo', 'remoteVideo', 'remotePlaceholder', 'subtitle'].map((id) => [id, document.getElementById(id)]));
let signaling;
let interpreter;
let peerConnection;
let localStream;
let remoteStream;
let role;

function setStatus(message, state = 'idle') {
  elements.detailStatus.textContent = message;
  elements.connectionStatus.textContent = state === 'connected' ? 'Connected' : state === 'error' ? 'Error' : 'Offline';
  elements.connectionStatus.dataset.state = state;
}

function sendSignal(message) { if (signaling?.readyState === WebSocket.OPEN) signaling.send(JSON.stringify(message)); }

async function startMedia() {
  localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  elements.localVideo.srcObject = localStream;
  elements.cameraMessage.style.display = 'none';
  elements.cameraState.textContent = 'On';
  elements.micState.textContent = 'On';
  elements.cameraButton.disabled = false;
  elements.micButton.disabled = false;
}

async function createPeer() {
  peerConnection = new RTCPeerConnection({ iceServers: config.iceServers });
  remoteStream = new MediaStream();
  elements.remoteVideo.srcObject = remoteStream;
  elements.remotePlaceholder.style.display = 'none';
  localStream.getTracks().forEach((track) => peerConnection.addTrack(track, localStream));
  peerConnection.ontrack = ({ streams }) => streams[0]?.getTracks().forEach((track) => remoteStream.addTrack(track));
  peerConnection.onicecandidate = ({ candidate }) => candidate && sendSignal({ type: 'ice-candidate', roomId: elements.roomId.value.trim(), candidate });
  peerConnection.onconnectionstatechange = () => setStatus(`Peer connection: ${peerConnection.connectionState}`, peerConnection.connectionState === 'connected' ? 'connected' : 'idle');
  if (role === 'caller') {
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);
    sendSignal({ type: 'offer', roomId: elements.roomId.value.trim(), description: offer });
  }
}

async function connectInterpreter() {
  interpreter = new WebSocket(config.interpreterUrl);
  interpreter.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.type === 'prediction') elements.subtitle.textContent = message.label;
    if (message.type === 'error') elements.subtitle.textContent = 'Interpreter model unavailable';
  };
}

function stopCall() {
  sendSignal({ type: 'leave', roomId: elements.roomId.value.trim() });
  signaling?.close(); interpreter?.close(); peerConnection?.close();
  localStream?.getTracks().forEach((track) => track.stop());
  localStream = null; peerConnection = null;
  elements.localVideo.srcObject = null; elements.remoteVideo.srcObject = null;
  elements.cameraMessage.style.display = 'block'; elements.remotePlaceholder.style.display = 'block';
  elements.cameraState.textContent = 'Off'; elements.micState.textContent = 'Off';
  elements.joinButton.disabled = false; elements.leaveButton.disabled = true; elements.cameraButton.disabled = true; elements.micButton.disabled = true;
  setStatus('Call ended');
}

elements.joinButton.onclick = async () => {
  if (!elements.roomId.value.trim()) return setStatus('Enter a room code', 'error');
  try {
    await startMedia();
    signaling = new WebSocket(config.signalingUrl);
    signaling.onopen = () => sendSignal({ type: 'join', roomId: elements.roomId.value.trim() });
    signaling.onmessage = async ({ data }) => {
      const message = JSON.parse(data);
      if (message.type === 'ready') { role = message.role; setStatus(`Joined as ${role}`, 'connected'); await connectInterpreter(); await createPeer(); }
      if (message.type === 'peer-joined') setStatus('Peer joined, negotiating', 'connected');
      if (message.type === 'offer') { await peerConnection.setRemoteDescription(message.description); const answer = await peerConnection.createAnswer(); await peerConnection.setLocalDescription(answer); sendSignal({ type: 'answer', roomId: elements.roomId.value.trim(), description: answer }); }
      if (message.type === 'answer') await peerConnection.setRemoteDescription(message.description);
      if (message.type === 'ice-candidate') await peerConnection.addIceCandidate(message.candidate);
      if (message.type === 'peer-left') setStatus('Peer left the room');
      if (message.type === 'error') setStatus(message.message ?? message.code, 'error');
    };
    signaling.onerror = () => setStatus('Signaling connection failed', 'error');
    elements.joinButton.disabled = true; elements.leaveButton.disabled = false;
  } catch (error) { setStatus(error.message ?? 'Camera permission is required', 'error'); }
};
elements.leaveButton.onclick = stopCall;
elements.cameraButton.onclick = () => { const track = localStream?.getVideoTracks()[0]; if (track) { track.enabled = !track.enabled; elements.cameraState.textContent = track.enabled ? 'On' : 'Off'; } };
elements.micButton.onclick = () => { const track = localStream?.getAudioTracks()[0]; if (track) { track.enabled = !track.enabled; elements.micState.textContent = track.enabled ? 'On' : 'Off'; } };
