import { ThemeProvider } from "../ThemeProvider";
import { ScribbleRoomList } from "../ScribbleRoomList";

export default function ScribbleRoomListExample() {
  return (
    <ThemeProvider>
      <ScribbleRoomList
        onBack={() => console.log("Back clicked")}
        onSelectRoom={(roomId) => console.log("Selected scribble room:", roomId)}
      />
    </ThemeProvider>
  );
}
