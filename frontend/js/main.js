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

// Connect socket to signaling server (runs on port 9000)
const socket = io("http://localhost:9000");
let localStream;
let caller = [];

let interpreterSocket;
let interpreterInterval;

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
    if (connectionStatus) {
        connectionStatus.textContent = "Online";
        connectionStatus.dataset.state = "connected";
    }
    if (detailStatus) detailStatus.textContent = "Connected to signaling server";
});

socket.on("disconnect", () => {
    if (connectionStatus) {
        connectionStatus.textContent = "Offline";
        connectionStatus.dataset.state = "idle";
    }
    if (detailStatus) detailStatus.textContent = "Disconnected from signaling server";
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
});

socket.on("answer", async ({ from, to, answer }) => {
    if (detailStatus) detailStatus.textContent = "Call established";
    const pc = PeerConnection.getInstance();
    await pc.setRemoteDescription(answer);
    endCallBtn.style.display = 'block';
    socket.emit("end-call", { from, to });
    caller = [from, to];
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


// start call method
const startCall = async (user) => {
    if (detailStatus) detailStatus.textContent = `Calling ${user}...`;
    console.log({ user })
    const pc = PeerConnection.getInstance();
    const offer = await pc.createOffer();
    console.log({ offer })
    await pc.setLocalDescription(offer);
    socket.emit("offer", { from: username.value, to: user, offer: pc.localDescription });
}

const endCall = () => {
    PeerConnection.destroy();
    endCallBtn.style.display = 'none';
    if (remoteVideo) remoteVideo.srcObject = null;
    const placeholder = document.getElementById("remotePlaceholder");
    if (placeholder) placeholder.style.display = 'block';

    if (interpreterSocket) {
        interpreterSocket.close();
        interpreterSocket = null;
    }
    stopSendingFrames();
}

// Interpreter connection & frame capture
// Interpreter connection & frame capture
let lastSpokenGesture = null;
let gestureDebounceTimer = null;

async function connectInterpreter() {
    const interpreterUrl = 'ws://127.0.0.1:8000/ws/interpreter';
    interpreterSocket = new WebSocket(interpreterUrl);

    interpreterSocket.onopen = () => {
        console.log("✅ Connected to Python Interpreter WebSocket!");
        startSendingFrames();
    };

    interpreterSocket.onmessage = ({ data }) => {
        try {
            const message = JSON.parse(data);
            const subtitle = document.getElementById("subtitle");

            if (subtitle) {
                if (message.status === 'success') {
                    if (message.gesture) {
                        subtitle.textContent = `Gesture: ${message.gesture}`;
                        
                        // Text-to-Speech Logic
                        if (message.gesture !== lastSpokenGesture && message.gesture !== "Model not trained yet") {
                            // If they change gesture, clear the timer
                            if (gestureDebounceTimer) clearTimeout(gestureDebounceTimer);
                            
                            // Only speak if they hold the sign steady for 800ms
                            gestureDebounceTimer = setTimeout(() => {
                                lastSpokenGesture = message.gesture;
                                const utterance = new SpeechSynthesisUtterance(message.gesture);
                                utterance.rate = 1.0;
                                utterance.pitch = 1.0;
                                window.speechSynthesis.speak(utterance);
                            }, 800);
                        }
                    } else if (message.hands_detected > 0) {
                        subtitle.textContent = `Hands Detected: ${message.hands_detected}`;
                    } else {
                        subtitle.textContent = "No hand detected";
                        // Reset spoken gesture if no hand is detected
                        if (lastSpokenGesture !== null) {
                            lastSpokenGesture = null;
                            if (gestureDebounceTimer) clearTimeout(gestureDebounceTimer);
                        }
                    }
                } else {
                    subtitle.textContent = `Error: ${message.message}`;
                }
            }
        } catch (e) {
            console.error("Interpreter message error:", e);
        }
    };

    interpreterSocket.onclose = () => {
        console.log("Interpreter WebSocket closed");
        stopSendingFrames();
    };

    interpreterSocket.onerror = (err) => {
        console.error("Interpreter connection failed:", err);
    };
}

function startSendingFrames() {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    interpreterInterval = setInterval(() => {
        if (interpreterSocket && interpreterSocket.readyState === WebSocket.OPEN && localStream) {
            const video = document.getElementById("localVideo");

            // Make sure the video is actively playing and has dimensions
            if (video && video.videoWidth > 0 && video.videoHeight > 0) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;

                context.drawImage(video, 0, 0, canvas.width, canvas.height);

                canvas.toBlob((blob) => {
                    if (blob && interpreterSocket.readyState === WebSocket.OPEN) {
                        interpreterSocket.send(blob);
                    }
                }, "image/jpeg", 0.8);
            }
        }
    }, 150);
}

function stopSendingFrames() {
    if (interpreterInterval) {
        clearInterval(interpreterInterval);
        interpreterInterval = null;
    }
}


// initialize app
const startMyVideo = async () => {
    try {
        console.log("Requesting camera/mic access...");
        let stream;
        try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
        } catch (e) {
            console.warn("Audio+Video failed, trying video only...", e);
            stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: true });
            if (micButton) micButton.disabled = true;
            if (micState) micState.textContent = 'Unavailable';
        }
        
        localStream = stream;
        localVideo.srcObject = stream;
        
        // Ensure local video plays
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
        if (detailStatus) detailStatus.textContent = "Camera & Microphone permission required";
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