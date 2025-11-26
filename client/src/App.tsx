import { useState } from "react";
import { ThemeProvider } from "./components/ThemeProvider";
import { LandingPage } from "./components/LandingPage";
import { WalletConnectModal } from "./components/WalletConnectModal";
import { AvatarPicker } from "./components/AvatarPicker";
import { HomeHub } from "./components/HomeHub";
import { SupportRoomList } from "./components/SupportRoomList";
import { ChatRoom } from "./components/ChatRoom";
import { FeedbackModal } from "./components/FeedbackModal";
import { ScribbleRoomList } from "./components/ScribbleRoomList";
import { ScribbleRoom } from "./components/ScribbleRoom";
import { NotesJournal } from "./components/NotesJournal";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { WalletProvider } from "./lib/WalletContext";

type Screen =
  | "landing"
  | "wallet"
  | "avatar"
  | "home"
  | "support-list"
  | "chat"
  | "feedback"
  | "scribble-list"
  | "scribble-room"
  | "notes";

interface UserProfile {
  wallet?: string;
  avatar?: string;
  nickname?: string;
  supportScore: number;
  opennessScore: number;
}

function App() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    supportScore: 0,
    opennessScore: 0,
  });
  const [selectedRoom, setSelectedRoom] = useState<{
    id: string;
    name: string;
    partner: string;
  } | null>(null);

  const handleStart = () => {
    setShowWalletModal(true);
  };

  const handleWalletConnect = (wallet: string) => {
    setUserProfile((prev) => ({ ...prev, wallet }));
    setScreen("avatar");
    setShowWalletModal(false);
  };

  const handleAvatarComplete = (avatar: string, nickname: string) => {
    setUserProfile((prev) => ({ ...prev, avatar, nickname }));
    setScreen("home");
  };

  const handleNavigate = (section: "support" | "scribble" | "notes") => {
    if (section === "support") {
      setScreen("support-list");
    } else if (section === "scribble") {
      setScreen("scribble-list");
    } else if (section === "notes") {
      setScreen("notes");
    }
  };

  const handleSelectSupportRoom = (roomId: string) => {
    const roomNames: Record<string, string> = {
      "work-stress": "Work Stress",
      anxiety: "Anxiety & Overthinking",
      loneliness: "Loneliness & Connection",
      relationship: "Relationship Pain",
      motivation: "Life Direction & Motivation",
      listen: "I just need someone to listen",
    };
    setSelectedRoom({
      id: roomId,
      name: roomNames[roomId] || "Support Room",
      partner: "QuietRain",
    });
    setScreen("chat");
  };

  const handleSelectScribbleRoom = (roomId: string) => {
    const roomNames: Record<string, string> = {
      stress: "Draw Through Stress",
      wordless: "Express Without Words",
      healing: "Hope & Healing Colors",
      doodle: "Just Wanna Doodle",
    };
    setSelectedRoom({
      id: roomId,
      name: roomNames[roomId] || "Scribble Room",
      partner: "CafeOrbit",
    });
    setScreen("scribble-room");
  };

  const handleChatComplete = () => {
    setShowFeedbackModal(true);
  };

  const handleFeedback = (rating: "positive" | "neutral" | "negative") => {
    if (rating === "positive") {
      setUserProfile((prev) => ({
        ...prev,
        supportScore: prev.supportScore + 1,
        opennessScore: prev.opennessScore + 1,
      }));
    } else if (rating === "neutral") {
      setUserProfile((prev) => ({
        ...prev,
        opennessScore: prev.opennessScore + 1,
      }));
    }
    setShowFeedbackModal(false);
    setScreen("home");
  };

  const handleScribbleComplete = () => {
    setScreen("home");
  };

  return (
    <QueryClientProvider client={queryClient}>
      <WalletProvider>
        <ThemeProvider>
          <TooltipProvider>
          {screen === "landing" && <LandingPage onStart={handleStart} />}
          
          {screen === "avatar" && (
            <AvatarPicker onComplete={handleAvatarComplete} />
          )}

          {screen === "home" && userProfile.nickname && (
            <HomeHub
              nickname={userProfile.nickname}
              supportScore={userProfile.supportScore}
              opennessScore={userProfile.opennessScore}
              onNavigate={handleNavigate}
            />
          )}

          {screen === "support-list" && (
            <SupportRoomList
              onBack={() => setScreen("home")}
              onSelectRoom={handleSelectSupportRoom}
            />
          )}

          {screen === "chat" && selectedRoom && (
            <ChatRoom
              roomName={selectedRoom.name}
              partnerName={selectedRoom.partner}
              onBack={() => setScreen("support-list")}
              onComplete={handleChatComplete}
            />
          )}

          {screen === "scribble-list" && (
            <ScribbleRoomList
              onBack={() => setScreen("home")}
              onSelectRoom={handleSelectScribbleRoom}
            />
          )}

          {screen === "scribble-room" && selectedRoom && (
            <ScribbleRoom
              roomName={selectedRoom.name}
              partnerName={selectedRoom.partner}
              onBack={() => setScreen("scribble-list")}
              onComplete={handleScribbleComplete}
            />
          )}

          {screen === "notes" && (
            <NotesJournal onBack={() => setScreen("home")} />
          )}

          <WalletConnectModal
            open={showWalletModal}
            onClose={() => setShowWalletModal(false)}
            onConnect={handleWalletConnect}
          />

          <FeedbackModal
            open={showFeedbackModal}
            onClose={() => setShowFeedbackModal(false)}
            onFeedback={handleFeedback}
          />

          <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </WalletProvider>
    </QueryClientProvider>
  );
}

export default App;
