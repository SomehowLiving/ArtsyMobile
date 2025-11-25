import { ThemeProvider } from "../ThemeProvider";
import { SupportRoomList } from "../SupportRoomList";

export default function SupportRoomListExample() {
  return (
    <ThemeProvider>
      <SupportRoomList
        onBack={() => console.log("Back clicked")}
        onSelectRoom={(roomId) => console.log("Selected room:", roomId)}
      />
    </ThemeProvider>
  );
}
