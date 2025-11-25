import { ThemeProvider } from "../ThemeProvider";
import { AvatarPicker } from "../AvatarPicker";

export default function AvatarPickerExample() {
  return (
    <ThemeProvider>
      <AvatarPicker
        onComplete={(avatar, nickname) =>
          console.log("Selected:", { avatar, nickname })
        }
      />
    </ThemeProvider>
  );
}
