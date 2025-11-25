import { ThemeProvider } from "../ThemeProvider";
import { ChatRoom } from "../ChatRoom";

export default function ChatRoomExample() {
  return (
    <ThemeProvider>
      <ChatRoom
        roomName="Loneliness & Connection"
        partnerName="QuietRain"
        onBack={() => console.log("Back clicked")}
        onComplete={() => console.log("Chat completed")}
      />
    </ThemeProvider>
  );
}
