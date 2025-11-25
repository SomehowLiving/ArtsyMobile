import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Cloud, Heart, Zap, Moon, Sparkles, Ear } from "lucide-react";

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
          {rooms.map((room) => (
            <Card
              key={room.id}
              className="cursor-pointer hover-elevate active-elevate-2 transition-all"
              onClick={() => onSelectRoom(room.id)}
              data-testid={`card-room-${room.id}`}
            >
              <CardHeader className="pb-4">
                <div className="flex items-center gap-4">
                  <div className={`${room.color}`}>{room.icon}</div>
                  <CardTitle className="text-xl">{room.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Find support and understanding in a safe space
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
