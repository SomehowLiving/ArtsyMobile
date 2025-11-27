
import { Server as HttpServer } from "http";
import { Server as SocketServer } from "socket.io";
import { log } from "./app";
import { storage } from "./storage";

export function setupSocketServer(httpServer: HttpServer) {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  // Broadcast room updates
  const broadcastRoomUpdate = async (roomId: string) => {
    const users = await storage.getRoomUsers(roomId);
    io.to(`waiting:${roomId}`).emit("room_users_update", users);
  };

  io.on("connection", (socket) => {
    log(`Socket connected: ${socket.id}`, "socket");

    // Get active users in all rooms from database
    socket.on("get_all_room_users", async (callback) => {
      const allRooms = await storage.getAllRoomUsers();
      callback(allRooms);
    });

    // Join waiting room to see who's active
    socket.on("join_waiting_room", async (data: { roomId: string; address: string; nickname: string }) => {
      const { roomId, address, nickname } = data;
      const waitingRoomId = `waiting:${roomId}`;
      
      socket.join(waitingRoomId);
      socket.data.roomId = roomId;
      socket.data.address = address;
      
      // Save to database
      await storage.joinRoom(socket.id, address, nickname, roomId);
      
      log(`User ${nickname} joined waiting room: ${roomId}`, "socket");
      await broadcastRoomUpdate(roomId);
    });

    // Leave waiting room
    socket.on("leave_waiting_room", async (roomId: string) => {
      const waitingRoomId = `waiting:${roomId}`;
      socket.leave(waitingRoomId);
      
      // Remove from database
      await storage.leaveRoom(socket.id);
      
      await broadcastRoomUpdate(roomId);
    });

    // Start a session with another user
    socket.on("start_session", async (data: { sessionId: string; roomId: string; partnerAddress: string }) => {
      const { sessionId, roomId, partnerAddress } = data;
      
      // Remove user from waiting room (database)
      await storage.leaveRoom(socket.id);
      
      await broadcastRoomUpdate(roomId);
      
      // Join actual session
      socket.join(sessionId);
      socket.data.sessionId = sessionId;
      socket.data.roomId = roomId;
      
      log(`Session started: ${sessionId}`, "socket");
    });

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
      
      // Clean up from all waiting rooms
      roomUsers.forEach((users, roomId) => {
        const filteredUsers = users.filter(u => u.socketId !== socket.id);
        if (filteredUsers.length > 0) {
          roomUsers.set(roomId, filteredUsers);
        } else {
          roomUsers.delete(roomId);
        }
        broadcastRoomUpdate(roomId);
      });
      
      if (socket.data.sessionId) {
        socket.to(socket.data.sessionId).emit("partner_left");
      }
    });
  });

  return io;
}
