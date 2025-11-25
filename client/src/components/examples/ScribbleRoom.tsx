import { ThemeProvider } from "../ThemeProvider";
import { ScribbleRoom } from "../ScribbleRoom";

export default function ScribbleRoomExample() {
  return (
    <ThemeProvider>
      <ScribbleRoom
        roomName="Draw Through Stress"
        partnerName="CafeOrbit"
        onBack={() => console.log("Back clicked")}
        onComplete={() => console.log("Session completed")}
      />
    </ThemeProvider>
  );
}
