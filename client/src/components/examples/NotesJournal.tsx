import { ThemeProvider } from "../ThemeProvider";
import { NotesJournal } from "../NotesJournal";

export default function NotesJournalExample() {
  return (
    <ThemeProvider>
      <NotesJournal onBack={() => console.log("Back clicked")} />
    </ThemeProvider>
  );
}
