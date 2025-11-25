import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Palette, Brush, Sparkles, Smile } from "lucide-react";

interface ScribbleRoom {
  id: string;
  title: string;
  icon: React.ReactNode;
  color: string;
}

interface ScribbleRoomListProps {
  onBack: () => void;
  onSelectRoom: (roomId: string) => void;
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
            <h1 className="text-3xl md:text-4xl font-serif">Scribble Rooms</h1>
            <p className="text-muted-foreground text-lg mt-1">
              Draw together, express your feelings
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {rooms.map((room) => (
            <Card
              key={room.id}
              className="cursor-pointer hover-elevate active-elevate-2 transition-all"
              onClick={() => onSelectRoom(room.id)}
              data-testid={`card-scribble-${room.id}`}
            >
              <CardHeader className="pb-4">
                <div className="flex items-center gap-4">
                  <div className={`${room.color}`}>{room.icon}</div>
                  <CardTitle className="text-xl">{room.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Create something expressive together
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
