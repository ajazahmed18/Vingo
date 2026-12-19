
import { io } from "socket.io-client";

const SERVER_URL = (import.meta.env.VITE_SERVER_URL || "https://vingo-ej70.onrender.com").replace(/\/$/, "");

const socket = io(SERVER_URL, {
    autoConnect: false,
    withCredentials: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000
});

export default socket;
