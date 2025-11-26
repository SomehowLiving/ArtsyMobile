
import { Server as HttpServer } from "http";
import { Server as SocketServer } from "socket.io";
import { log } from "./app";

export function setupSocketServer(httpServer: HttpServer) {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    log(`Socket connected: ${socket.id}`, "socket");

    // Join a session
    socket.on("join_session", (sessionId: string) => {
      socket.join(sessionId);
      socket.data.sessionId = sessionId;
      log(`User joined session: ${sessionId}`, "socket");
      
      // Notify others in the room
      socket.to(sessionId).emit("partner_joined");
    });

    // Chat message
    socket.on("message", (data: { text: string; timestamp: number }) => {
      if (!socket.data.sessionId) return;
      
      // Forward to partner only
      socket.to(socket.data.sessionId).emit("message", {
        text: data.text,
        timestamp: data.timestamp,
      });
    });

    // Canvas drawing stroke
    socket.on("draw", (stroke: any) => {
      if (!socket.data.sessionId) return;
      
      // Broadcast stroke to partner
      socket.to(socket.data.sessionId).emit("draw", stroke);
    });

    // Canvas clear
    socket.on("clear_canvas", () => {
      if (!socket.data.sessionId) return;
      socket.to(socket.data.sessionId).emit("clear_canvas");
    });

    // End session
    socket.on("end_session", () => {
      if (!socket.data.sessionId) return;
      
      // Notify both users to show feedback
      io.to(socket.data.sessionId).emit("show_feedback");
    });

    socket.on("disconnect", () => {
      log(`Socket disconnected: ${socket.id}`, "socket");
      
      if (socket.data.sessionId) {
        socket.to(socket.data.sessionId).emit("partner_left");
      }
    });
  });

  return io;
}
