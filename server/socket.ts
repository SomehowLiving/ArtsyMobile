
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
      socket.data.nickname = nickname;
      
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
    socket.on("start_session", async (data: { sessionId: string; roomId: string; partnerAddress: string; partnerNickname: string }) => {
      const { sessionId, roomId, partnerAddress, partnerNickname } = data;
      
      const initiatorAddress = socket.data.address;
      const initiatorNickname = socket.data.nickname || "Anonymous";
      
      // Find the partner's socket
      const sockets = await io.fetchSockets();
      const partnerSocket = sockets.find(s => s.data.address === partnerAddress && s.data.roomId === roomId);
      
      if (partnerSocket) {
        // Both users join the session
        socket.join(sessionId);
        partnerSocket.join(sessionId);
        
        socket.data.sessionId = sessionId;
        partnerSocket.data.sessionId = sessionId;
        
        // Remove both from waiting room
        await storage.leaveRoom(socket.id);
        await storage.leaveRoom(partnerSocket.id);
        
        await broadcastRoomUpdate(roomId);
        
        // Notify partner that session started
        partnerSocket.emit("session_started", {
          sessionId,
          roomId,
          partnerNickname: initiatorNickname,
          partnerAddress: initiatorAddress,
        });
        
        log(`Session started: ${sessionId} between ${initiatorNickname} and ${partnerNickname}`, "socket");
      } else {
        socket.emit("partner_not_found");
      }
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

    // Scribble room join (persistent drawing)
    socket.on("join_scribble", async (data: { roomId: string; address: string; nickname: string; isCollaborative: boolean }) => {
      const { roomId, address, nickname, isCollaborative } = data;
      const scribbleSessionId = `scribble:${roomId}`;
      
      socket.join(scribbleSessionId);
      socket.data.scribbleRoom = roomId;
      socket.data.address = address;
      socket.data.nickname = nickname;
      socket.data.isCollaborative = isCollaborative;
      
      // Get previous drawings in this room
      const drawings = await storage.getDrawingsByRoom(roomId);
      socket.emit("drawing_history", drawings);
      
      // Notify others in scribble room
      socket.to(scribbleSessionId).emit("user_joined_scribble", { nickname, address });
      log(`User ${nickname} joined scribble room: ${roomId}`, "socket");
    });

    // Drawing stroke in scribble room
    socket.on("scribble_stroke", (data: { stroke: any; roomId: string }) => {
      const scribbleSessionId = `scribble:${data.roomId}`;
      
      // Broadcast to all users in this scribble room
      socket.to(scribbleSessionId).emit("remote_stroke", data.stroke);
    });

    // Save drawing to database
    socket.on("save_drawing", async (data: { roomId: string; strokes: string; isCollaborative: boolean; collaborators?: string[] }) => {
      try {
        const drawing = await storage.saveDrawing({
          roomId: data.roomId,
          creatorAddress: socket.data.address,
          strokes: data.strokes,
          isCollaborative: data.isCollaborative ? 1 : 0,
          collaborators: data.collaborators ? JSON.stringify(data.collaborators) : null,
        });
        
        socket.emit("drawing_saved", { drawingId: drawing.id });
        log(`Drawing saved: ${drawing.id}`, "socket");
      } catch (error) {
        socket.emit("save_error", { error: "Failed to save drawing" });
      }
    });

    // End session
    socket.on("end_session", () => {
      if (!socket.data.sessionId) return;
      
      // Notify both users to show feedback
      io.to(socket.data.sessionId).emit("show_feedback");
    });

    socket.on("disconnect", async () => {
      log(`Socket disconnected: ${socket.id}`, "socket");
      
      // Clean up from database
      const roomId = socket.data.roomId;
      if (roomId) {
        await storage.leaveRoom(socket.id);
        await broadcastRoomUpdate(roomId);
      }
      
      if (socket.data.sessionId) {
        socket.to(socket.data.sessionId).emit("partner_left");
      }
    });
  });

  return io;
}
