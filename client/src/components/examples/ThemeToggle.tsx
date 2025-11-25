import { ThemeProvider } from "../ThemeProvider";
import { ThemeToggle } from "../ThemeToggle";

export default function ThemeToggleExample() {
  return (
    <ThemeProvider>
      <div className="p-8 grain-texture min-h-screen">
        <ThemeToggle />
      </div>
    </ThemeProvider>
  );
}
