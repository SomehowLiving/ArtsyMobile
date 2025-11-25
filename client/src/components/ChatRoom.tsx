import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Send, SkipForward, Heart } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Message {
  id: string;
  text: string;
  sender: "me" | "other";
  timestamp: Date;
}

interface ChatRoomProps {
  roomName: string;
  partnerName: string;
  onBack: () => void;
  onComplete: () => void;
}

export function ChatRoom({ roomName, partnerName, onBack, onComplete }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "I've been feeling really disconnected lately...",
      sender: "other",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [timeRemaining, setTimeRemaining] = useState(480);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setTimeout(onComplete, 500);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onComplete]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (inputValue.trim()) {
      const newMessage: Message = {
        id: Date.now().toString(),
        text: inputValue,
        sender: "me",
        timestamp: new Date(),
      };
      setMessages([...messages, newMessage]);
      setInputValue("");
      console.log("Message sent:", inputValue);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="h-screen flex flex-col grain-texture">
      <div className="border-b bg-card/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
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
                <h2 className="font-serif text-xl">{roomName}</h2>
                <p className="text-sm text-muted-foreground">
                  with {partnerName} (anonymous)
                </p>
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-serif tabular-nums">
                {formatTime(timeRemaining)}
              </div>
              <p className="text-xs text-muted-foreground">remaining</p>
            </div>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 px-4" ref={scrollRef}>
        <div className="max-w-4xl mx-auto py-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === "me" ? "justify-end" : "justify-start"}`}
            >
              <Card
                className={`max-w-[80%] px-4 py-3 ${
                  message.sender === "me"
                    ? "bg-primary text-primary-foreground"
                    : "bg-card"
                }`}
              >
                <p className="text-base leading-relaxed">{message.text}</p>
              </Card>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="border-t bg-card/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 space-y-3">
          <div className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Type your message..."
              className="flex-1 rounded-2xl"
              data-testid="input-message"
            />
            <Button
              size="icon"
              onClick={handleSend}
              data-testid="button-send"
              className="rounded-full"
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex gap-2 justify-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => console.log("Skip partner")}
              data-testid="button-skip"
              className="rounded-full"
            >
              <SkipForward className="h-4 w-4 mr-2" />
              Skip partner
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => console.log("Ground me")}
              data-testid="button-ground"
              className="rounded-full"
            >
              <Heart className="h-4 w-4 mr-2" />
              Ground Me
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
