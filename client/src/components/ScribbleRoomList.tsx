import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Palette, Brush, Sparkles, Smile, Users } from "lucide-react";
import { io, Socket } from "socket.io-client";
import { useWallet } from "@/lib/WalletContext";

interface ScribbleRoom {
  id: string;
  title: string;
  icon: React.ReactNode;
  color: string;
}

interface RoomUser {
  socketId: string;
  address: string;
  nickname: string;
  joinedAt: number;
}

interface ScribbleRoomListProps {
  onBack: () => void;
  onSelectRoom: (roomId: string, sessionId: string, partnerNickname?: string, partnerAddress?: string) => void;
}

const rooms: ScribbleRoom[] = [
  {
    id: "stress",
    title: "Draw Through Stress",
    icon: <Palette className="h-6 w-6" />,
    color: "text-chart-1",
  },
  {
    id: "wordless",
    title: "Express Without Words",
    icon: <Brush className="h-6 w-6" />,
    color: "text-chart-4",
  },
  {
    id: "healing",
    title: "Hope & Healing Colors",
    icon: <Sparkles className="h-6 w-6" />,
    color: "text-chart-2",
  },
  {
    id: "doodle",
    title: "Just Wanna Doodle",
    icon: <Smile className="h-6 w-6" />,
    color: "text-chart-5",
  },
];

export function ScribbleRoomList({ onBack, onSelectRoom }: ScribbleRoomListProps) {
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
      onSelectRoom(data.roomId, data.sessionId, data.partnerNickname, data.partnerAddress);
    });

    return () => {
      newSocket.close();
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

  const getUsersInRoom = (roomId: string): RoomUser[] => {
    return (roomUsers[roomId] || []).filter(u => u.address !== account);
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
                Waiting for drawing partners...
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Active Artists ({activeUsers.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {activeUsers.length === 0 ? (
                <div className="space-y-3">
                  <p className="text-muted-foreground text-center py-4">
                    No one else here yet. Start drawing alone!
                  </p>
                  <Button 
                    onClick={() => handleStartChat(account, "You")} 
                    className="w-full"
                    data-testid="button-draw-alone"
                  >
                    Start Drawing Alone
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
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
                            onClick={() => handleStartChat(user.address, user.nickname)}
                            size="sm"
                          >
                            Draw Together
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                  <Button 
                    onClick={() => handleStartChat(account, "You")} 
                    variant="outline"
                    className="w-full"
                    data-testid="button-draw-alone-with-others"
                  >
                    Or Draw Alone
                  </Button>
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
            <h1 className="text-3xl md:text-4xl font-serif">Scribble Rooms</h1>
            <p className="text-muted-foreground text-lg mt-1">
              Draw together, express your feelings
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
                data-testid={`card-scribble-${room.id}`}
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
                    Create something expressive together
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