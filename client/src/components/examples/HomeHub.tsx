import { ThemeProvider } from "../ThemeProvider";
import { HomeHub } from "../HomeHub";

export default function HomeHubExample() {
  return (
    <ThemeProvider>
      <HomeHub
        nickname="MidnightFern"
        supportScore={12}
        opennessScore={9}
        onNavigate={(section) => console.log("Navigate to:", section)}
      />
    </ThemeProvider>
  );
}
