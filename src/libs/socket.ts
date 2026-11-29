import { io, Socket } from "socket.io-client";

let socketInstance: Socket | null = null;
let currentToken: string | null = null;

export const getSocket = (): Socket | null => {
  const token = localStorage.getItem("token");
  if (!token) {
    if (socketInstance) {
      socketInstance.disconnect();
      socketInstance = null;
      currentToken = null;
    }
    return null;
  }

  if (!socketInstance || currentToken !== token) {
    if (socketInstance) {
      socketInstance.disconnect();
    }
    currentToken = token;
    socketInstance = io(import.meta.env.VITE_BASE_URL, {
      auth: { token },
    });
  }

  return socketInstance;
};
