import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Cloud, Heart, Zap, Moon, Sparkles, Ear, Users } from "lucide-react";
import { io, Socket } from "socket.io-client";
import { useWallet } from "@/lib/WalletContext";

interface RoomUser {
  socketId: string;
  address: string;
  nickname: string;
  joinedAt: number;
}



interface SupportRoom {
  id: string;
  title: string;
  icon: React.ReactNode;
  color: string;
}

interface SupportRoomListProps {
  onBack: () => void;
  onSelectRoom: (roomId: string, sessionId: string, partnerNickname?: string, partnerAddress?: string) => void;
}

const rooms: SupportRoom[] = [
  {
    id: "work-stress",
    title: "Work Stress",
    icon: <Zap className="h-6 w-6" />,
    color: "text-chart-1",
  },
  {
    id: "anxiety",
    title: "Anxiety & Overthinking",
    icon: <Moon className="h-6 w-6" />,
    color: "text-chart-3",
  },
  {
    id: "loneliness",
    title: "Loneliness & Connection",
    icon: <Cloud className="h-6 w-6" />,
    color: "text-chart-2",
  },
  {
    id: "relationship",
    title: "Relationship Pain",
    icon: <Heart className="h-6 w-6" />,
    color: "text-chart-4",
  },
  {
    id: "motivation",
    title: "Life Direction & Motivation",
    icon: <Sparkles className="h-6 w-6" />,
    color: "text-chart-5",
  },
  {
    id: "listen",
    title: "I just need someone to listen",
    icon: <Ear className="h-6 w-6" />,
    color: "text-primary",
  },
];

export function SupportRoomList({ onBack, onSelectRoom }: SupportRoomListProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [roomUsers, setRoomUsers] = useState<Record<string, RoomUser[]>>({});
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const { account } = useWallet();

  useEffect(() => {
    const newSocket = io(window.location.origin);
    setSocket(newSocket);

    newSocket.emit("get_all_room_users", (allRooms: Record<string, RoomUser[]>) => {
      setRoomUsers(allRooms);
    });

    newSocket.on("room_users_update", () => {
      newSocket.emit("get_all_room_users", (allRooms: Record<string, RoomUser[]>) => {
        setRoomUsers(allRooms);
      });
    });

    // Listen for session started by partner
    newSocket.on("session_started", (data: { sessionId: string; roomId: string; partnerNickname: string; partnerAddress: string }) => {
      setSelectedRoomId(data.roomId);
      // Store socket in sessionStorage so ChatRoom can access it
      sessionStorage.setItem("chatSocket", JSON.stringify({ sessionId: data.sessionId, roomId: data.roomId }));
      onSelectRoom(data.roomId, data.sessionId, data.partnerNickname, data.partnerAddress);
    });

    // Don't close socket - keep it alive for the session
    return () => {
      // Store socket reference for ChatRoom to use
      (window as any).supportRoomSocket = newSocket;
    };
  }, [onSelectRoom]);

  // const handleRoomSelect = async (roomId: string) => {
  //   if (socket && account) {
  //     const profile = await window.aptos?.getAccount();
  //     const nickname = profile?.address?.slice(-4) || "Anonymous";
  //     socket.emit("join_waiting_room", {
  //       roomId,
  //       address: account,
  //       nickname,
  //     });
  //     setSelectedRoomId(roomId);
  //     // Removed the onSelectRoom call here to keep the user in the waiting room
  //   }
  // };

  const handleRoomSelect = (roomId: string) => {
  if (!socket || !account) return;

  const nickname = account.slice(-4);

  socket.emit("join_waiting_room", {
    roomId,
    address: account,
    nickname,
  });

  setSelectedRoomId(roomId);
};

  const handleBack = () => {
    if (socket && selectedRoomId) {
      socket.emit("leave_waiting_room", selectedRoomId);
    }
    setSelectedRoomId(null);
    onBack();
  };

  const getUsersInRoom = (roomId: string): RoomUser[] => {
    return (roomUsers[roomId] || []).filter(u => u.address !== account);
  };

  // Function to handle joining a user directly
  const handleJoinUser = (user: RoomUser) => {
    if (socket && selectedRoomId && account) {
      // Create a session between the two users
      const sessionId = `session:${selectedRoomId}:${Date.now()}`;

      // Emit to start session with this specific user
      socket.emit("start_session", {
        sessionId,
        roomId: selectedRoomId,
        partnerAddress: user.address,
        partnerNickname: user.nickname,
      });

      // Navigate to chat room with session info (pass nickname and address)
      onSelectRoom(selectedRoomId, sessionId, user.nickname, user.address);
    }
  };

  const handleStartChat = (userAddress: string, userNickname: string) => {
    if (socket && selectedRoomId) {
      const sessionId = `session:${selectedRoomId}:${Date.now()}`;
      socket.emit("start_session", {
        sessionId,
        roomId: selectedRoomId,
        partnerAddress: userAddress,
        partnerNickname: userNickname,
      });
      onSelectRoom(selectedRoomId, sessionId, userNickname, userAddress);
    }
  };


  if (selectedRoomId) {
    const room = rooms.find(r => r.id === selectedRoomId);
    const activeUsers = getUsersInRoom(selectedRoomId);

    return (
      <div className="min-h-screen grain-texture">
        <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              className="rounded-full"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl md:text-4xl font-serif">{room?.title}</h1>
              <p className="text-muted-foreground text-lg mt-1">
                Waiting for others to join...
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Active Users ({activeUsers.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activeUsers.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No one else here yet. Others will see you when they join!
                </p>
              ) : (
                <div className="space-y-3">
                  {activeUsers.map((user) => (
                    <Card key={user.socketId} className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{user.nickname}</p>
                          <p className="text-xs text-muted-foreground">
                            {user.address.slice(0, 6)}...{user.address.slice(-4)}
                          </p>
                        </div>
                        <Button
                          onClick={() => handleJoinUser(user)}
                          size="sm"
                        >
                          Start Chat
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grain-texture">
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            data-testid="button-back"
            className="rounded-full"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl md:text-4xl font-serif">Support Rooms</h1>
            <p className="text-muted-foreground text-lg mt-1">
              Find someone who understands
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {rooms.map((room) => {
            const activeUsers = getUsersInRoom(room.id);
            return (
              <Card
                key={room.id}
                className="cursor-pointer hover-elevate active-elevate-2 transition-all"
                onClick={() => handleRoomSelect(room.id)}
                data-testid={`card-room-${room.id}`}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`${room.color}`}>{room.icon}</div>
                      <CardTitle className="text-xl">{room.title}</CardTitle>
                    </div>
                    {activeUsers.length > 0 && (
                      <Badge variant="secondary" className="gap-1">
                        <Users className="h-3 w-3" />
                        {activeUsers.length}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Talk to someone who gets it
                  </p>
                  {activeUsers.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">Active now:</p>
                      <div className="flex flex-wrap gap-2">
                        {activeUsers.slice(0, 3).map((user) => (
                          <Badge key={user.socketId} variant="outline" className="text-xs">
                            {user.nickname}
                          </Badge>
                        ))}
                        {activeUsers.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{activeUsers.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}