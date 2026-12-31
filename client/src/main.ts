import { io } from "socket.io-client";
import "./style.css";

const connectionStatus = document.querySelector<HTMLParagraphElement>("#connection");
if (!connectionStatus) {
  throw new Error("Connection status element is missing.");
}

const socket = io();
socket.on("connect", () => {
  connectionStatus.textContent = "Realtime server connected.";
});
socket.on("disconnect", () => {
  connectionStatus.textContent = "Realtime server disconnected.";
});
socket.on("connect_error", (error) => {
  connectionStatus.textContent = `Connection failed: ${error.message}`;
});
