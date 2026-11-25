// --- Server Configuration ---
const API_URL = "https://signnodetogether-api.onrender.com";
const SIGNALING_URL = "https://signnodetogether-signaling.onrender.com";
const WS_INTERPRETER_URL = "wss://signnodetogether-api.onrender.com/ws/interpreter";

const createUserBtn = document.getElementById("create-user");
const username = document.getElementById("username");
const allusersHtml = document.getElementById("allusers");
const localVideo = document.getElementById("localVideo");
const remoteVideo = document.getElementById("remoteVideo");
const endCallBtn = document.getElementById("end-call-btn");

const cameraButton = document.getElementById("cameraButton");
const micButton = document.getElementById("micButton");
const cameraState = document.getElementById("cameraState");
const micState = document.getElementById("micState");
const detailStatus = document.getElementById("detailStatus");
const connectionStatus = document.getElementById("connectionStatus");

// Show connecting state immediately instead of staying "Offline"
if (connectionStatus) {
    connectionStatus.textContent = "Connecting...";
    connectionStatus.dataset.state = "connecting";
}
if (detailStatus) detailStatus.textContent = "Connecting to signaling server...";

if (username && !username.value) {
    const savedName = localStorage.getItem("snt_fullname");
    if (savedName) username.value = savedName;
}

// Connect socket to signaling server with mobile-friendly reconnection options
let socket;
if (typeof io !== "undefined") {
    socket = io(SIGNALING_URL, {
        transports: ["websocket", "polling"],
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        timeout: 20000
    });
} else {
    console.error("Socket.io library not loaded");
    socket = {
        on: () => {},
        emit: () => {},
        connected: false
    };
    if (connectionStatus) {
        connectionStatus.textContent = "Signaling Offline";
        connectionStatus.dataset.state = "error";
    }
}

let localStream;
let caller = [];

let interpreterSocket;
let interpreterInterval;
let dataChannel = null;
let lastSpokenRemoteGesture = null;
let remoteGestureDebounceTimer = null;

function setupDataChannel(channel) {
    if (!channel) return;
    dataChannel = channel;
    dataChannel.onopen = () => {
        console.log("RTCDataChannel open for real-time ISL subtitles");
    };
    dataChannel.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            if (data.type === "sign-detected") {
                onPeerSignReceived(data);
            }
        } catch (e) {
            console.error("DataChannel parse error:", e);
        }
    };
    dataChannel.onclose = () => {
        console.log("RTCDataChannel closed");
    };
    dataChannel.onerror = (err) => {
        console.warn("RTCDataChannel error:", err);
    };
}

function onPeerSignReceived({ from, gesture, hands_detected }) {
    const subtitle = document.getElementById("subtitle");
    if (!subtitle) return;

    if (gesture && gesture !== "Model not trained yet" && gesture !== "Unrecognized") {
        subtitle.textContent = `${from || "Remote"}: ${gesture}`;
        subtitle.style.borderLeftColor = "var(--green)";
        subtitle.style.display = "block";

        // Speak remote peer's sign if TTS setting is enabled on this client
        const ttsEnabled = localStorage.getItem('snt_tts') !== 'false';
        if (ttsEnabled && gesture !== lastSpokenRemoteGesture) {
            if (remoteGestureDebounceTimer) clearTimeout(remoteGestureDebounceTimer);
            remoteGestureDebounceTimer = setTimeout(() => {
                lastSpokenRemoteGesture = gesture;
                if ('speechSynthesis' in window) {
                    const utterance = new SpeechSynthesisUtterance(gesture);
                    utterance.rate = 1.0;
                    utterance.pitch = 1.0;
                    window.speechSynthesis.speak(utterance);
                }
            }, 500);
        }
    } else if (hands_detected > 0) {
        subtitle.textContent = `${from || "Remote"} is signing...`;
        subtitle.style.borderLeftColor = "var(--blue)";
    } else {
        subtitle.textContent = "No hand detected";
        subtitle.style.borderLeftColor = "var(--blue)";
        if (lastSpokenRemoteGesture !== null) {
            lastSpokenRemoteGesture = null;
            if (remoteGestureDebounceTimer) clearTimeout(remoteGestureDebounceTimer);
        }
    }
}

function broadcastSignToPeer(gesture, hands_detected) {
    if (!caller || caller.length < 2) return;
    const remoteUser = (caller[0] === username.value ? caller[1] : caller[0]);
    if (!remoteUser) return;

    const payload = {
        type: "sign-detected",
        from: username.value,
        gesture: gesture || "",
        hands_detected: hands_detected || 0
    };

    // 1. Direct peer-to-peer RTCDataChannel (Ultra low latency)
    if (dataChannel && dataChannel.readyState === "open") {
        try {
            dataChannel.send(JSON.stringify(payload));
        } catch (e) {
            // fallback to socket relay
        }
    }

    // 2. Socket.IO relay (Guaranteed fallback delivery)
    if (socket && socket.connected) {
        socket.emit("sign-detected", {
            from: username.value,
            to: remoteUser,
            gesture: gesture || "",
            hands_detected: hands_detected || 0
        });
    }
}

// Single Method for peer connection
const PeerConnection = (function () {
    let peerConnection;

    const createPeerConnection = () => {
        const config = {
            iceServers: [
                {
                    urls: 'stun:stun.l.google.com:19302'
                }
            ]
        };
        peerConnection = new RTCPeerConnection(config);

        // Listen for RTCDataChannel created by the caller
        peerConnection.ondatachannel = function (event) {
            console.log("Received remote RTCDataChannel:", event.channel.label);
            setupDataChannel(event.channel);
        };

        // add local stream to peer connection
        if (localStream) {
            localStream.getTracks().forEach(track => {
                peerConnection.addTrack(track, localStream);
            });
        }
        // listen to remote stream and add to peer connection
        peerConnection.ontrack = function (event) {
            remoteVideo.srcObject = event.streams[0];
            const placeholder = document.getElementById("remotePlaceholder");
            if (placeholder) placeholder.style.display = 'none';
        }
        // listen for ice candidate
        peerConnection.onicecandidate = function (event) {
            if (event.candidate) {
                socket.emit("icecandidate", event.candidate);
            }
        }

        return peerConnection;
    }

    return {
        getInstance: () => {
            if (!peerConnection) {
                peerConnection = createPeerConnection();
            }
            return peerConnection;
        },
        destroy: () => {
            if (peerConnection) {
                peerConnection.close();
                peerConnection = null;
            }
        }
    }
})();

// handle browser events
createUserBtn.addEventListener("click", (e) => {
    if (username.value !== "") {
        const usernameContainer = document.querySelector(".username-input");
        socket.emit("join-user", username.value);
        if (usernameContainer) usernameContainer.style.display = 'none';

        const usersListContainer = document.getElementById("usersListContainer");
        if (usersListContainer) usersListContainer.style.display = 'block';
    }
});

endCallBtn.addEventListener("click", (e) => {
    socket.emit("call-ended", caller);
});

// Update connection pill on socket events
socket.on("connect", () => {
    console.log("Signaling server connected:", socket.id);
    if (connectionStatus) {
        connectionStatus.textContent = "Online";
        connectionStatus.dataset.state = "connected";
    }
    if (detailStatus) detailStatus.textContent = "Connected to signaling server";
});

if (socket && socket.io) {
    socket.io.on("reconnect_attempt", (attempt) => {
        if (connectionStatus) {
            connectionStatus.textContent = "Connecting...";
            connectionStatus.dataset.state = "connecting";
        }
        if (detailStatus) detailStatus.textContent = `Server waking up / reconnecting (${attempt})...`;
    });
}

socket.on("reconnect", () => {
    console.log("Reconnected to signaling server:", socket.id);
    if (connectionStatus) {
        connectionStatus.textContent = "Online";
        connectionStatus.dataset.state = "connected";
    }
    if (detailStatus) detailStatus.textContent = "Connected to signaling server";
});

socket.on("connect_error", (error) => {
    console.error("Signaling error:", error.message);
    if (connectionStatus) {
        connectionStatus.textContent = "Connecting...";
        connectionStatus.dataset.state = "connecting";
    }
    if (detailStatus) detailStatus.textContent = `Server waking up: ${error.message}`;
});

socket.on("disconnect", (reason) => {
    console.log("Signaling server disconnected:", reason);
    if (connectionStatus) {
        connectionStatus.textContent = "Offline";
        connectionStatus.dataset.state = "idle";
    }
    if (detailStatus) detailStatus.textContent = "Disconnected from signaling server";
});

// Auto-reconnect when user unlocks phone or switches back to tab
document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
        console.log("App resumed on device, verifying connection...");
        if (!socket.connected) {
            socket.connect();
        }
        if (localStream && (!interpreterSocket || interpreterSocket.readyState !== WebSocket.OPEN)) {
            connectInterpreter();
        }
    }
});

// handle socket events
socket.on("joined", allusers => {
    console.log({ allusers });
    const createUsersHtml = () => {
        allusersHtml.innerHTML = "";

        for (const user in allusers) {
            const li = document.createElement("li");
            const isBusy = allusers[user].inCall;
            li.textContent = `${user} ${user === username.value ? "(You)" : isBusy ? "(Busy)" : ""}`;

            if (user !== username.value) {
                const button = document.createElement("button");
                button.classList.add("call-btn");

                if (isBusy) {
                    button.disabled = true;
                    button.style.opacity = "0.5";
                    button.style.cursor = "not-allowed";
                    button.innerHTML = `
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                      </svg> Busy
                    `;
                } else {
                    button.addEventListener("click", (e) => {
                        startCall(user);
                    });

                    button.innerHTML = `
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                      </svg> Call
                    `;
                }

                li.appendChild(button);
            }

            allusersHtml.appendChild(li);
        }
    }

    createUsersHtml();
});

 
socket.on("offer", async ({ from, to, offer }) => {
    if (detailStatus) detailStatus.textContent = `Receiving call from ${from}...`;
    const pc = PeerConnection.getInstance();
    await pc.setRemoteDescription(offer);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socket.emit("answer", { from, to, answer: pc.localDescription });
    caller = [from, to];
    endCallBtn.style.display = 'block';

    const remoteLabel = document.getElementById("remoteTileLabel");
    if (remoteLabel) remoteLabel.textContent = `Remote: ${from}`;
    const subtitle = document.getElementById("subtitle");
    if (subtitle) subtitle.textContent = `Connected with ${from}`;
});

socket.on("answer", async ({ from, to, answer }) => {
    if (detailStatus) detailStatus.textContent = "Call established";
    const pc = PeerConnection.getInstance();
    await pc.setRemoteDescription(answer);
    endCallBtn.style.display = 'block';
    socket.emit("end-call", { from, to });
    caller = [from, to];

    const remoteUser = (caller[0] === username.value ? caller[1] : caller[0]);
    const remoteLabel = document.getElementById("remoteTileLabel");
    if (remoteLabel && remoteUser) remoteLabel.textContent = `Remote: ${remoteUser}`;
    const subtitle = document.getElementById("subtitle");
    if (subtitle) subtitle.textContent = `Connected with ${remoteUser}`;
});

socket.on("icecandidate", async candidate => {
    console.log({ candidate });
    const pc = PeerConnection.getInstance();
    await pc.addIceCandidate(new RTCIceCandidate(candidate));
});

socket.on("end-call", ({ from, to }) => {
    endCallBtn.style.display = "block";
});

socket.on("call-ended", (caller) => {
    if (detailStatus) detailStatus.textContent = "Call ended";
    endCall();
});

socket.on("busy", ({ to }) => {
    if (detailStatus) detailStatus.textContent = `${to} is busy in another call`;
    alert(`${to} is busy in another call.`);
    endCall();
});

// Real-time peer gesture received over Socket.IO signaling relay
socket.on("peer-sign-detected", ({ from, gesture, hands_detected }) => {
    onPeerSignReceived({ from, gesture, hands_detected });
});

// start call method
const startCall = async (user) => {
    if (detailStatus) detailStatus.textContent = `Calling ${user}...`;
    console.log({ user });
    const pc = PeerConnection.getInstance();

    // Create RTCDataChannel on caller side
    try {
        const dc = pc.createDataChannel("isl-channel", { ordered: true });
        setupDataChannel(dc);
    } catch (e) {
        console.warn("Could not create RTCDataChannel:", e);
    }

    const offer = await pc.createOffer();
    console.log({ offer });
    await pc.setLocalDescription(offer);
    socket.emit("offer", { from: username.value, to: user, offer: pc.localDescription });
}

const endCall = () => {
    PeerConnection.destroy();
    endCallBtn.style.display = 'none';
    if (remoteVideo) remoteVideo.srcObject = null;
    const placeholder = document.getElementById("remotePlaceholder");
    if (placeholder) placeholder.style.display = 'block';

    const remoteLabel = document.getElementById("remoteTileLabel");
    if (remoteLabel) remoteLabel.textContent = "Remote signer";
    const subtitle = document.getElementById("subtitle");
    if (subtitle) subtitle.textContent = "Waiting for a second person to join";
    const localSub = document.getElementById("localSubtitle");
    if (localSub) localSub.textContent = "Camera ready";

    if (dataChannel) {
        try { dataChannel.close(); } catch (e) {}
        dataChannel = null;
    }
    caller = [];

    if (interpreterReconnectTimer) {
        clearTimeout(interpreterReconnectTimer);
        interpreterReconnectTimer = null;
    }
    if (interpreterSocket) {
        interpreterSocket.close();
        interpreterSocket = null;
    }
    stopSendingFrames();
}

// Interpreter connection & frame capture
let lastSpokenGesture = null;
let gestureDebounceTimer = null;

const HAND_CONNECTIONS = [
    [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
    [0, 5], [5, 6], [6, 7], [7, 8],       // Index
    [0, 9], [9, 10], [10, 11], [11, 12],  // Middle
    [0, 13], [13, 14], [14, 15], [15, 16], // Ring
    [0, 17], [17, 18], [18, 19], [19, 20], // Pinky
    [5, 9], [9, 13], [13, 17]             // Palm
];

function drawLandmarks(landmarksData) {
    const canvas = document.getElementById("landmarkCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const video = document.getElementById("localVideo");

    // Check if landmarks overlay setting is enabled (default: true)
    const landmarksEnabled = localStorage.getItem('snt_landmarks') !== 'false';
    if (!landmarksEnabled || !landmarksData || landmarksData.length === 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
    }

    if (video && video.videoWidth > 0) {
        canvas.width = video.clientWidth || video.videoWidth;
        canvas.height = video.clientHeight || video.videoHeight;
    } else {
        canvas.width = canvas.clientWidth || 640;
        canvas.height = canvas.clientHeight || 480;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    landmarksData.forEach((hand, handIdx) => {
        // Line styling
        ctx.strokeStyle = handIdx === 0 ? "#00F0FF" : "#38BDF8";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Draw connections
        HAND_CONNECTIONS.forEach(([i, j]) => {
            if (hand[i] && hand[j]) {
                const x1 = hand[i].x * canvas.width;
                const y1 = hand[i].y * canvas.height;
                const x2 = hand[j].x * canvas.width;
                const y2 = hand[j].y * canvas.height;

                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
            }
        });

        // Draw joint nodes (dots)
        hand.forEach((lm, idx) => {
            const x = lm.x * canvas.width;
            const y = lm.y * canvas.height;

            ctx.beginPath();
            const isFingertip = [4, 8, 12, 16, 20].includes(idx);
            ctx.arc(x, y, isFingertip ? 5 : 4, 0, 2 * Math.PI);
            ctx.fillStyle = isFingertip ? "#F59E0B" : "#FFFFFF";
            ctx.fill();
            ctx.strokeStyle = "#0F172A";
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });
    });
}

let isSendingFrame = false;
let interpreterReconnectTimer = null;

async function connectInterpreter() {
    if (interpreterReconnectTimer) {
        clearTimeout(interpreterReconnectTimer);
        interpreterReconnectTimer = null;
    }

    // Prevent multiple parallel WebSocket connections
    if (interpreterSocket && (interpreterSocket.readyState === WebSocket.CONNECTING || interpreterSocket.readyState === WebSocket.OPEN)) {
        return;
    }

    console.log("Connecting to FastAPI WebSocket:", WS_INTERPRETER_URL);
    try {
        const ws = new WebSocket(WS_INTERPRETER_URL);
        interpreterSocket = ws;

        ws.onopen = () => {
            console.log("FastAPI WebSocket connected");
            const subtitle = document.getElementById("subtitle");
            if (subtitle && subtitle.textContent.includes("Reconnecting")) {
                subtitle.textContent = "Interpreter ready";
            }
            isSendingFrame = false;
            startSendingFrames();
        };

        ws.onmessage = (event) => {
            isSendingFrame = false; // Response received, ready for next frame
            console.log("Recognition result:", event.data);
            try {
                const message = JSON.parse(event.data);
                const localSub = document.getElementById("localSubtitle");
                const remoteSub = document.getElementById("subtitle");
                const isCallActive = Boolean(caller && caller.length === 2);

                if (message.status === 'success') {
                    // Draw landmarks skeleton overlay
                    drawLandmarks(message.landmarks);

                    if (message.gesture) {
                        // 1. Show live feedback on your own video tile
                        if (localSub) {
                            localSub.style.display = 'block';
                            localSub.textContent = `You: ${message.gesture}`;
                            localSub.style.borderLeftColor = 'var(--orange)';
                        }

                        // 2. If not currently in a call, also show in preview screen
                        if (!isCallActive && remoteSub) {
                            remoteSub.textContent = `Gesture: ${message.gesture}`;
                            remoteSub.style.borderLeftColor = 'var(--blue)';
                        }

                        // 3. CRITICAL: When in a call, send gesture in real time to the other person!
                        if (isCallActive) {
                            broadcastSignToPeer(message.gesture, message.hands_detected);
                        }

                        // Text-to-Speech Logic for local signing (when not in call)
                        const ttsEnabled = localStorage.getItem('snt_tts') !== 'false';
                        if (!isCallActive && ttsEnabled && message.gesture !== lastSpokenGesture && message.gesture !== "Model not trained yet" && message.gesture !== "Unrecognized") {
                            if (gestureDebounceTimer) clearTimeout(gestureDebounceTimer);
                            gestureDebounceTimer = setTimeout(() => {
                                lastSpokenGesture = message.gesture;
                                if ('speechSynthesis' in window) {
                                    const utterance = new SpeechSynthesisUtterance(message.gesture);
                                    utterance.rate = 1.0;
                                    utterance.pitch = 1.0;
                                    window.speechSynthesis.speak(utterance);
                                }
                            }, 800);
                        }
                    } else if (message.hands_detected > 0) {
                        if (localSub) {
                            localSub.style.display = 'block';
                            localSub.textContent = `Hands: ${message.hands_detected}`;
                            localSub.style.borderLeftColor = 'var(--blue)';
                        }
                        if (!isCallActive && remoteSub) {
                            remoteSub.textContent = `Hands Detected: ${message.hands_detected}`;
                        }
                        if (isCallActive) {
                            broadcastSignToPeer("", message.hands_detected);
                        }
                    } else {
                        if (localSub) {
                            localSub.textContent = "No hand detected";
                            localSub.style.borderLeftColor = '#64748B';
                        }
                        if (!isCallActive && remoteSub) {
                            remoteSub.textContent = "No hand detected";
                        }
                        if (isCallActive) {
                            broadcastSignToPeer("", 0);
                        }
                        if (lastSpokenGesture !== null) {
                            lastSpokenGesture = null;
                            if (gestureDebounceTimer) clearTimeout(gestureDebounceTimer);
                        }
                    }
                } else {
                    if (localSub) localSub.textContent = `Error: ${message.message}`;
                    if (!isCallActive && remoteSub) remoteSub.textContent = `Error: ${message.message}`;
                }
            } catch (e) {
                console.error("Interpreter message error:", e);
            }
        };

        ws.onerror = (error) => {
            console.error("WebSocket error:", error);
            isSendingFrame = false;
        };

        ws.onclose = (event) => {
            console.log(`WebSocket disconnected (code: ${event.code}, reason: ${event.reason || 'normal'})`);
            isSendingFrame = false;
            stopSendingFrames();

            // Automatically attempt reconnect after 2.5 seconds if local camera stream is active
            if (localStream && localStream.active) {
                const subtitle = document.getElementById("subtitle");
                if (subtitle) subtitle.textContent = "Reconnecting interpreter...";
                interpreterReconnectTimer = setTimeout(() => {
                    console.log("Attempting to reconnect interpreter WebSocket...");
                    connectInterpreter();
                }, 2500);
            }
        };
    } catch (e) {
        console.error("Failed to initialize interpreter WebSocket:", e);
    }
}

function startSendingFrames() {
    if (interpreterInterval) {
        clearInterval(interpreterInterval);
        interpreterInterval = null;
    }

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    interpreterInterval = setInterval(() => {
        if (!interpreterSocket || interpreterSocket.readyState !== WebSocket.OPEN || !localStream) {
            return;
        }

        // Pacing: Skip frame if previous frame is still processing or socket buffer is busy
        if (isSendingFrame || interpreterSocket.bufferedAmount > 0) {
            return;
        }

        const video = document.getElementById("localVideo");
        if (video && video.videoWidth > 0 && video.videoHeight > 0) {
            // Downscale to max dimension 480px (reduces frame size from ~300KB to ~15KB, saving 95% bandwidth & CPU)
            const maxDim = 480;
            let targetW = video.videoWidth;
            let targetH = video.videoHeight;
            if (targetW > maxDim || targetH > maxDim) {
                const scale = maxDim / Math.max(targetW, targetH);
                targetW = Math.round(targetW * scale);
                targetH = Math.round(targetH * scale);
            }

            canvas.width = targetW;
            canvas.height = targetH;
            context.drawImage(video, 0, 0, targetW, targetH);

            isSendingFrame = true;
            canvas.toBlob((blob) => {
                if (blob && interpreterSocket && interpreterSocket.readyState === WebSocket.OPEN) {
                    interpreterSocket.send(blob);
                } else {
                    isSendingFrame = false;
                }
            }, "image/jpeg", 0.65);
        }
    }, 150);
}

function stopSendingFrames() {
    if (interpreterInterval) {
        clearInterval(interpreterInterval);
        interpreterInterval = null;
    }
    isSendingFrame = false;
}


// initialize app
const startMyVideo = async () => {
    // Check if getUserMedia is supported (requires HTTPS or localhost on phones)
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.warn("getUserMedia is not supported or not running in a secure context (HTTPS).");
        if (detailStatus) {
            detailStatus.textContent = window.location.protocol === "http:"
                ? "Camera requires HTTPS. Please access via https://"
                : "Camera not supported on this browser";
        }
        connectInterpreter();
        return;
    }

    try {
        console.log("Requesting camera/mic access...");
        let stream;
        const videoConstraints = {
            facingMode: "user", // Prefer front/selfie camera on mobile phones
            width: { ideal: 640 },
            height: { ideal: 480 }
        };

        try {
            stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
                video: videoConstraints
            });
        } catch (e) {
            console.warn("Audio+Video failed, trying video only...", e);
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    audio: false,
                    video: videoConstraints
                });
            } catch (videoFallbackErr) {
                console.warn("Specific video constraints failed, trying generic video...", videoFallbackErr);
                stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: true });
            }
            if (micButton) micButton.disabled = true;
            if (micState) micState.textContent = 'Unavailable';
        }
        
        localStream = stream;
        localVideo.srcObject = stream;
        
        // Ensure local video plays on mobile devices
        localVideo.play().catch(e => console.log("Video auto-play handling:", e));

        // Hide local camera message placeholder
        const localMsg = document.getElementById("cameraMessage");
        if (localMsg) localMsg.style.display = 'none';
        
        // Enable camera/mic toggle buttons
        if (cameraButton) cameraButton.disabled = false;
        
        // Only enable mic button if we successfully grabbed an audio track
        if (micButton) {
            if (localStream.getAudioTracks().length > 0) {
                micButton.disabled = false;
                if (micState) micState.textContent = 'On';
            } else {
                micButton.disabled = true;
                if (micState) micState.textContent = 'Unavailable';
            }
        }
        
        if (cameraState) cameraState.textContent = 'On';
        
        // Connect to FastAPI interpreter service safely
        connectInterpreter();
    } catch(error) {
        console.error("Camera permission denied or error:", error);
        if (detailStatus) {
            detailStatus.textContent = error.name === "NotAllowedError" || error.name === "PermissionDeniedError"
                ? "Camera permission denied. Please allow camera in phone browser settings."
                : `Camera error: ${error.message || error.name}`;
        }
        // Still attempt interpreter connection so state is preserved
        connectInterpreter();
    }
}

// Attach camera/mic toggle event listeners
if (cameraButton) {
    cameraButton.addEventListener("click", () => {
        if (!localStream) return;
        const tracks = localStream.getVideoTracks();
        if (tracks.length > 0) {
            const track = tracks[0];
            track.enabled = !track.enabled;
            cameraState.textContent = track.enabled ? 'On' : 'Off';
            
            // Show/hide the "Camera is off" placeholder message
            const localMsg = document.getElementById("cameraMessage");
            if (localMsg) {
                localMsg.style.display = track.enabled ? 'none' : 'flex';
            }
        } else {
            cameraState.textContent = 'Unavailable';
        }
    });
}

if (micButton) {
    micButton.addEventListener("click", () => {
        if (!localStream) return;
        const tracks = localStream.getAudioTracks();
        if (tracks.length > 0) {
            const track = tracks[0];
            track.enabled = !track.enabled;
            micState.textContent = track.enabled ? 'On' : 'Off';
        } else {
            micState.textContent = 'Unavailable';
        }
    });
}

startMyVideo();