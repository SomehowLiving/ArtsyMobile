
import { Server as HttpServer } from "http";
import { Server as SocketServer } from "socket.io";
import { log } from "./app";

// Track users in rooms
interface RoomUser {
  socketId: string;
  address: string;
  nickname: string;
  joinedAt: number;
}

const roomUsers = new Map<string, RoomUser[]>();

export function setupSocketServer(httpServer: HttpServer) {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  // Helper to get active users in a room
  const getActiveRoomUsers = (roomId: string) => {
    return roomUsers.get(roomId) || [];
  };

  // Broadcast room updates
  const broadcastRoomUpdate = (roomId: string) => {
    const users = getActiveRoomUsers(roomId);
    io.to(`waiting:${roomId}`).emit("room_users_update", users);
  };

  io.on("connection", (socket) => {
    log(`Socket connected: ${socket.id}`, "socket");

    // Get active users in all rooms
    socket.on("get_all_room_users", (callback) => {
      const allRooms: Record<string, RoomUser[]> = {};
      roomUsers.forEach((users, roomId) => {
        allRooms[roomId] = users;
      });
      callback(allRooms);
    });

    // Join waiting room to see who's active
    socket.on("join_waiting_room", (data: { roomId: string; address: string; nickname: string }) => {
      const { roomId, address, nickname } = data;
      const waitingRoomId = `waiting:${roomId}`;
      
      socket.join(waitingRoomId);
      
      // Add user to room list
      const users = roomUsers.get(roomId) || [];
      const existingIndex = users.findIndex(u => u.address === address);
      
      if (existingIndex === -1) {
        users.push({
          socketId: socket.id,
          address,
          nickname,
          joinedAt: Date.now(),
        });
        roomUsers.set(roomId, users);
      } else {
        users[existingIndex].socketId = socket.id;
      }
      
      log(`User ${nickname} joined waiting room: ${roomId}`, "socket");
      broadcastRoomUpdate(roomId);
    });

    // Leave waiting room
    socket.on("leave_waiting_room", (roomId: string) => {
      const waitingRoomId = `waiting:${roomId}`;
      socket.leave(waitingRoomId);
      
      // Remove user from room list
      const users = roomUsers.get(roomId) || [];
      const filteredUsers = users.filter(u => u.socketId !== socket.id);
      
      if (filteredUsers.length > 0) {
        roomUsers.set(roomId, filteredUsers);
      } else {
        roomUsers.delete(roomId);
      }
      
      broadcastRoomUpdate(roomId);
    });

    // Start a session with another user
    socket.on("start_session", (data: { sessionId: string; roomId: string; partnerAddress: string }) => {
      const { sessionId, roomId, partnerAddress } = data;
      
      // Remove both users from waiting room
      const users = roomUsers.get(roomId) || [];
      const filteredUsers = users.filter(
        u => u.socketId !== socket.id && u.address !== partnerAddress
      );
      
      if (filteredUsers.length > 0) {
        roomUsers.set(roomId, filteredUsers);
      } else {
        roomUsers.delete(roomId);
      }
      
      broadcastRoomUpdate(roomId);
      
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
