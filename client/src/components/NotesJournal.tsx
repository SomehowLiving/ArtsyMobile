import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Plus, Lock } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { notesService } from "@/lib/notes";

interface Note {
  id: string;
  content: string;
  timestamp: Date;
  preview: string;
}

interface NotesJournalProps {
  onBack: () => void;
}

export function NotesJournal({ onBack }: NotesJournalProps) {
  const [notes, setNotes] = useState<Note[]>([
    {
      id: "1",
      content: "Talking about my work stress helped me realize I need better boundaries...",
      timestamp: new Date(Date.now() - 86400000),
      preview: "Talking about my work stress helped...",
    },
  ]);
  const [currentNote, setCurrentNote] = useState("");
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);

  const handleSaveNote = async () => {
    if (currentNote.trim()) {
      const sessionId = Date.now();
      
      try {
        // Save encrypted note
        await notesService.saveNote(sessionId, currentNote);
        
        const newNote: Note = {
          id: sessionId.toString(),
          content: currentNote,
          timestamp: new Date(),
          preview: currentNote.substring(0, 50) + "...",
        };
        setNotes([newNote, ...notes]);
        setCurrentNote("");
        setSelectedNoteId(null);
      } catch (error) {
        console.error("Failed to save note:", error);
      }
    }
  };

  const handleSelectNote = (note: Note) => {
    setSelectedNoteId(note.id);
    setCurrentNote(note.content);
  };

  const handleNewNote = () => {
    setSelectedNoteId(null);
    setCurrentNote("");
  };

  return (
    <div className="h-screen flex flex-col grain-texture">
      <div className="border-b bg-card/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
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
                <h1 className="text-2xl font-serif">Private Notes</h1>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Lock className="h-3 w-3" />
                  Encrypted and only you can read them
                </p>
              </div>
            </div>
            <Button
              onClick={handleNewNote}
              data-testid="button-new-note"
              className="rounded-full"
              size="icon"
            >
              <Plus className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-full md:w-80 border-r bg-card/30">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-2">
              {notes.map((note) => (
                <Card
                  key={note.id}
                  className={`cursor-pointer hover-elevate active-elevate-2 transition-all ${
                    selectedNoteId === note.id ? "ring-2 ring-primary" : ""
                  }`}
                  onClick={() => handleSelectNote(note)}
                  data-testid={`card-note-${note.id}`}
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-normal text-muted-foreground">
                      {note.timestamp.toLocaleDateString()}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm line-clamp-2">{note.preview}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className="flex-1 flex flex-col">
          <div className="flex-1 p-6">
            <Textarea
              value={currentNote}
              onChange={(e) => setCurrentNote(e.target.value)}
              placeholder="Write your private reflection here..."
              className="w-full h-full resize-none text-base leading-relaxed rounded-2xl"
              data-testid="textarea-note"
            />
          </div>

          <div className="border-t bg-card/50 backdrop-blur-sm p-4">
            <div className="max-w-4xl mx-auto flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={handleNewNote}
                data-testid="button-discard"
              >
                Discard
              </Button>
              <Button
                onClick={handleSaveNote}
                disabled={!currentNote.trim()}
                data-testid="button-save"
              >
                Save Note
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
