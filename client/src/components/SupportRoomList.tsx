import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Cloud, Heart, Zap, Moon, Sparkles, Ear, Users } from "lucide-react";
import React from "react"; // Import React

// Assuming these are defined elsewhere or will be implemented
declare function getUsersInRoom(roomId: string): { address: string; nickname: string }[];
declare function fetchNotesFromBlockchain(address: string): Promise<string[]>;


interface SupportRoom {
  id: string;
  title: string;
  icon: React.ReactNode;
  color: string;
}

interface SupportRoomListProps {
  onBack: () => void;
  onSelectRoom: (roomId: string) => void;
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
  // Placeholder for dynamic note fetching - this would typically be in a more
  // appropriate component or context, possibly tied to a user's specific address.
  // For this example, it's shown here as a conceptual addition.
  const [notes, setNotes] = React.useState<{ [key: string]: string[] }>({});

  React.useEffect(() => {
    // This effect would ideally run when a user's address is known and relevant
    // For demonstration, let's assume a user address is available.
    const fetchNotes = async (address: string) => {
      try {
        const fetchedNotes = await fetchNotesFromBlockchain(address);
        setNotes((prevNotes) => ({ ...prevNotes, [address]: fetchedNotes }));
      } catch (error) {
        console.error("Error fetching notes:", error);
      }
    };

    // Example: Fetch notes for a hypothetical user address
    // In a real app, you'd get this from auth context or props.
    const hypotheticalUserAddress = "0x1234567890abcdef"; // Replace with actual user address
    fetchNotes(hypotheticalUserAddress);
  }, []);


  return (
    <div className="min-h-screen grain-texture">
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            data-testid="button-back"
            className="rounded-full"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl md:text-4xl font-serif">Support Rooms</h1>
            <p className="text-muted-foreground text-lg mt-1">
              Select what you need today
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
                onClick={() => onSelectRoom(room.id)}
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
                          <Badge key={user.address} variant="outline" className="text-xs">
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
                  {/* Display notes for the specific room if available */}
                  {notes[room.id] && notes[room.id].length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">Your Notes:</p>
                      <ul className="list-disc list-inside text-xs text-muted-foreground">
                        {notes[room.id].map((note, index) => (
                          <li key={index}>{note}</li>
                        ))}
                      </ul>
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