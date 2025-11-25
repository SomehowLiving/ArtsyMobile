import { ThemeProvider } from "../ThemeProvider";
import { LandingPage } from "../LandingPage";

export default function LandingPageExample() {
  return (
    <ThemeProvider>
      <LandingPage onStart={() => console.log("Start clicked")} />
    </ThemeProvider>
  );
}
