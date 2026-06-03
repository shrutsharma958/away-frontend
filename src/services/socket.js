import {io} from "socket.io-client"

const socket = io(
    "https://away-backend-7p25.onrender.com", { // ✅ http not https
    transports: ["websocket"]
}
);
export default socket;