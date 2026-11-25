import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const app = express();
const server = createServer(app);

const allowedOrigins = [
    "https://signnodetogether-frontend.vercel.app",
    "http://localhost:5173",
    "http://localhost:3000",
    "http://localhost:8000",
    "http://localhost:9000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:8000",
    "http://127.0.0.1:9000"
];

function isOriginAllowed(origin) {
    if (!origin) return true;
    if (allowedOrigins.includes(origin)) return true;
    if (origin.endsWith(".vercel.app")) return true;
    // Allow private LAN IPs for testing from phone on same Wi-Fi
    if (/^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$/.test(origin)) {
        return true;
    }
    return false;
}

// Socket.IO server configuration with CORS for Vercel, mobile, and local environments
const io = new Server(server, {
    cors: {
        origin: (origin, callback) => {
            if (isOriginAllowed(origin)) {
                return callback(null, true);
            }
            return callback(new Error("Not allowed by CORS"), false);
        },
        methods: ["GET", "POST"],
        credentials: true
    }
});

const allusers = {};

const __dirname = dirname(fileURLToPath(import.meta.url));

// Express CORS middleware
app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (isOriginAllowed(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin || "*");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type");
        res.setHeader("Access-Control-Allow-Credentials", "true");
    }
    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }
    next();
});

// Expose the frontend directory statically
app.use(express.static(join(__dirname, "../frontend")));

// Health check endpoint for Render
app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", service: "Signaling server" });
});

// Handle incoming HTTP request for index.html
app.get("/", (req, res) => {
    console.log("GET Request /");
    res.sendFile(join(__dirname, "../frontend/index.html"));
});

// handle socket connections
io.on("connection", (socket) => {
    console.log(`Someone connected to socket server and socket id is ${socket.id}`);
    
    socket.on("join-user", username => {
        console.log(`${username} joined socket connection`);
        allusers[username] = { username, id: socket.id, inCall: false, peer: null };
        // inform everyone that someone joined
        io.emit("joined", allusers);
    });

    socket.on("offer", ({from, to, offer}) => {
        console.log({from , to, offer });
        if (allusers[to] && allusers[to].inCall) {
            socket.emit("busy", { to });
            return;
        }
        
        // Mark both as in call
        if (allusers[from]) {
            allusers[from].inCall = true;
            allusers[from].peer = to;
        }
        if (allusers[to]) {
            allusers[to].inCall = true;
            allusers[to].peer = from;
        }
        
        // Notify all clients of updated busy statuses
        io.emit("joined", allusers);
        
        if (allusers[to]) {
            io.to(allusers[to].id).emit("offer", {from, to, offer});
        }
    });

    socket.on("answer", ({from, to, answer}) => {
       if (allusers[from]) {
           io.to(allusers[from].id).emit("answer", {from, to, answer});
       }
    });

    socket.on("end-call", ({from, to}) => {
        // Keep them marked as inCall = true since the call is active.
        // We only relay this to show the End Call button on the receiver side.
        if (allusers[to]) {
            io.to(allusers[to].id).emit("end-call", {from, to});
        }
    });

    socket.on("call-ended", caller => {
        const [from, to] = caller;
        if (allusers[from]) {
            allusers[from].inCall = false;
            allusers[from].peer = null;
        }
        if (allusers[to]) {
            allusers[to].inCall = false;
            allusers[to].peer = null;
        }
        io.emit("joined", allusers);

        if (allusers[from]) {
            io.to(allusers[from].id).emit("call-ended", caller);
        }
        if (allusers[to]) {
            io.to(allusers[to].id).emit("call-ended", caller);
        }
    });

    socket.on("icecandidate", candidate => {
        console.log({ candidate });
        //broadcast to other peers
        socket.broadcast.emit("icecandidate", candidate);
    });

    // Real-time ISL gesture relay between calling peers
    socket.on("sign-detected", ({ from, to, gesture, hands_detected }) => {
        if (to && allusers[to]) {
            io.to(allusers[to].id).emit("peer-sign-detected", { from, gesture, hands_detected });
        }
    });

    socket.on("disconnect", () => {
        let disconnectedUsername = null;
        for (const username in allusers) {
            if (allusers[username].id === socket.id) {
                disconnectedUsername = username;
                break;
            }
        }
        if (disconnectedUsername) {
            console.log(`${disconnectedUsername} disconnected`);
            const peer = allusers[disconnectedUsername].peer;
            if (peer && allusers[peer]) {
                allusers[peer].inCall = false;
                allusers[peer].peer = null;
                io.to(allusers[peer].id).emit("call-ended", [disconnectedUsername, peer]);
            }
            delete allusers[disconnectedUsername];
            io.emit("joined", allusers);
        }
    });
});

const PORT = process.env.PORT || 9000;

server.listen(PORT, () => {
    console.log(`Signaling server running on ${PORT}`);
});
