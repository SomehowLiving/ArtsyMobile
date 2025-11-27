
import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Send, SkipForward, Heart } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { io, Socket } from "socket.io-client";

interface Message {
  id: string;
  text: string;
  sender: "me" | "other";
  timestamp: Date;
}

interface ChatRoomProps {
  roomName: string;
  partnerName: string;
  sessionId: string;
  onBack: () => void;
  onComplete: () => void;
}

export function ChatRoom({ roomName, partnerName, sessionId, onBack, onComplete }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [timeRemaining, setTimeRemaining] = useState(480);
  const [socket, setSocket] = useState<Socket | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize socket connection - reuse existing or create new
  useEffect(() => {
    let activeSocket = (window as any).supportRoomSocket;
    
    if (!activeSocket) {
      activeSocket = io(window.location.origin);
    }
    
    setSocket(activeSocket);

    // Join the session
    activeSocket.emit("join_session", sessionId);

    // Listen for incoming messages
    const messageHandler = (data: { text: string; timestamp: number }) => {
      const newMessage: Message = {
        id: Date.now().toString() + Math.random(),
        text: data.text,
        sender: "other",
        timestamp: new Date(data.timestamp),
      };
      setMessages((prev) => [...prev, newMessage]);
    };

    activeSocket.on("message", messageHandler);

    // Listen for partner joined
    const partnerJoinedHandler = () => {
      console.log("Partner joined the session");
    };
    
    activeSocket.on("partner_joined", partnerJoinedHandler);

    // Listen for partner left
    const partnerLeftHandler = () => {
      console.log("Partner left the session");
    };
    
    activeSocket.on("partner_left", partnerLeftHandler);

    // Listen for show feedback event
    const showFeedbackHandler = () => {
      onComplete();
    };
    
    activeSocket.on("show_feedback", showFeedbackHandler);

    return () => {
      activeSocket.off("message", messageHandler);
      activeSocket.off("partner_joined", partnerJoinedHandler);
      activeSocket.off("partner_left", partnerLeftHandler);
      activeSocket.off("show_feedback", showFeedbackHandler);
      // Don't close the socket - keep it for the session
    };
  }, [sessionId, onComplete]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (socket) {
            socket.emit("end_session");
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [socket]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (inputValue.trim() && socket) {
      const timestamp = Date.now();
      
      // Add message locally
      const newMessage: Message = {
        id: timestamp.toString() + Math.random(),
        text: inputValue,
        sender: "me",
        timestamp: new Date(timestamp),
      };
      setMessages((prev) => [...prev, newMessage]);

      // Send to partner via socket
      socket.emit("message", {
        text: inputValue,
        timestamp,
      });

      setInputValue("");
    }
  };

  const handleSkipPartner = () => {
    if (socket) {
      socket.emit("end_session");
    }
    onComplete();
  };

  const handleGroundMe = () => {
    const groundingMessage = "Take a deep breath. You're safe here. Let's pause for a moment.";
    if (socket) {
      const timestamp = Date.now();
      
      // Add grounding message locally
      const newMessage: Message = {
        id: timestamp.toString() + Math.random(),
        text: groundingMessage,
        sender: "me",
        timestamp: new Date(timestamp),
      };
      setMessages((prev) => [...prev, newMessage]);

      // Send to partner
      socket.emit("message", {
        text: groundingMessage,
        timestamp,
      });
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
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground py-8">
              <p>Start the conversation...</p>
            </div>
          )}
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
              onClick={handleSkipPartner}
              data-testid="button-skip"
              className="rounded-full"
            >
              <SkipForward className="h-4 w-4 mr-2" />
              Skip partner
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleGroundMe}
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
