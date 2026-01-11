import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  const { account , signMessage} = useWallet();
  const [encryptionKey, setEncryptionKey] = useState<string | null>(null);


  // Load note hashes from blockchain on mount
  useEffect(() => {
    if (account) {
      aptosService.getNoteHashes(account).then((hashes) => {
        setBlockchainHashes(hashes);
      });
    }
  }, [account]);

const getEncryptionKey = async () => {
  if (encryptionKey) return encryptionKey;
  if (!signMessage || !account) {
    throw new Error("Wallet not connected");
  }

  const response = await signMessage({
    message: "empath_notes_encryption_key_v1",
    nonce: "0",
  });

  const key = notesService.deriveKeyFromSignature(response.signature);
  setEncryptionKey(key);
  return key;
};

  // Load notes from local storage
  useEffect(() => {
    const loadNotes = async () => {
      try {
        const noteMetadata = await notesService.getAllNotes();
        const loadedNotes: Note[] = [];
        
        const key = await getEncryptionKey();

for (const metadata of noteMetadata) {
  const content = await notesService.readNote(
    metadata.sessionId,
    key
  );

  if (content) {
    loadedNotes.push({
      id: metadata.sessionId.toString(),
      content,
      timestamp: new Date(metadata.timestamp),
      preview: content.substring(0, 50) + "...",
    });
  }
}

        
        setNotes(loadedNotes);
      } catch (error) {
        console.error("Error loading notes:", error);
      }
    };

    loadNotes();
  }, []);



const handleSaveNote = async () => {
  if (!currentNote.trim() || !account) return;

  try {
    const sessionId = Date.now();
    const key = await getEncryptionKey();

    await notesService.saveNote(sessionId, currentNote, key);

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