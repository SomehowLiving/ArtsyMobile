import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Plus, Lock } from "lucide-react";
import { notesService } from "@/lib/notes";
import { useWallet } from "@/lib/WalletContext";
import { aptosService } from "@/lib/aptos";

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
  const [notes, setNotes] = useState<Note[]>([]); // Initialize with empty array
  const [currentNote, setCurrentNote] = useState("");
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [blockchainHashes, setBlockchainHashes] = useState<string[]>([]);
  const { account } = useWallet();

  // Load note hashes from blockchain on mount
  useEffect(() => {
    if (account) {
      aptosService.getNoteHashes(account).then((hashes) => {
        setBlockchainHashes(hashes);
      });
    }
  }, [account]);

  // Load notes from local storage or blockchain if account is available
  useEffect(() => {
    const loadNotes = async () => {
      const storedNotes = notesService.getNotes(); // Assuming this fetches from local storage
      if (account && blockchainHashes.length > 0) {
        // Fetch notes from blockchain if hashes are present
        const blockchainNotes = await Promise.all(
          blockchainHashes.map(async (hash) => {
            try {
              const noteData = await aptosService.getNoteByHash(hash);
              // Assuming aptosService returns { content: string, timestamp: number }
              return {
                id: hash, // Use hash as ID for blockchain notes
                content: noteData.content,
                timestamp: new Date(noteData.timestamp),
                preview: noteData.content.substring(0, 50) + "...",
              };
            } catch (error) {
              console.error(`Failed to fetch note with hash ${hash}:`, error);
              return null; // Return null for failed fetches
            }
          })
        );
        // Filter out any null results from failed fetches
        const validBlockchainNotes = blockchainNotes.filter((note): note is Note => note !== null);

        // Combine local and blockchain notes, prioritizing blockchain if duplicates exist
        const combinedNotesMap = new Map<string, Note>();
        storedNotes.forEach(note => combinedNotesMap.set(note.id, note));
        validBlockchainNotes.forEach(note => combinedNotesMap.set(note.id, note)); // Blockchain notes will overwrite if IDs match

        setNotes(Array.from(combinedNotesMap.values()));
      } else {
        setNotes(storedNotes); // Fallback to local storage notes if no account or hashes
      }
    };

    loadNotes();
  }, [account, blockchainHashes]);


  const handleSaveNote = async () => {
    if (currentNote.trim()) {
      const sessionId = Date.now(); // Using timestamp for local notes ID

      try {
        // Save encrypted note to local storage
        await notesService.saveNote(sessionId.toString(), currentNote);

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
              <div className="flex-1">
                <h1 className="text-2xl font-serif">Private Notes</h1>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Lock className="h-3 w-3" />
                  Encrypted and only you can read them
                  {blockchainHashes.length > 0 && (
                    <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full ml-2">
                      {blockchainHashes.length} verified on-chain
                    </span>
                  )}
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