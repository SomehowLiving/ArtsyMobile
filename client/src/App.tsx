import { useState, useEffect } from "react";
import { ThemeProvider } from "./components/ThemeProvider";
import { LandingPage } from "./components/LandingPage";
import { WalletConnectModal } from "./components/WalletConnectModal";
import { WalletNotInstalledModal } from "./components/WalletNotInstalledModal";
import { AvatarPicker } from "./components/AvatarPicker";
import { HomeHub } from "./components/HomeHub";
import { UserProfile } from "./components/UserProfile";
import { SupportRoomList } from "./components/SupportRoomList";
import { ChatRoom } from "./components/ChatRoom";
import { FeedbackModal } from "./components/FeedbackModal";
import { ScribbleRoomList } from "./components/ScribbleRoomList";
import { ScribbleRoom } from "./components/ScribbleRoom";
import { NotesJournal } from "./components/NotesJournal";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClientProvider } from "@tanstack/react-query";
import { AptosWalletAdapterProvider } from "@aptos-labs/wallet-adapter-react";
import { Network } from "@aptos-labs/ts-sdk";
import { queryClient } from "./lib/queryClient";
import { WalletProvider, useWallet } from "./lib/WalletContext";
import { aptosService } from "./lib/aptos";

type Screen =
  | "landing"
  | "wallet"
  | "avatar"
  | "home"
  | "profile"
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

interface SessionInfo {
  partnerNickname: string;
  roomName: string;
  sessionId: string;
  partnerAddress: string;
}

function AppContent() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showWalletNotInstalledModal, setShowWalletNotInstalledModal] =
    useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    supportScore: 0,
    opennessScore: 0,
  });
  const [selectedRoom, setSelectedRoom] = useState<string>("");
  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null);

  const {
    account,
    connected,
    walletInstalled,
    connect,
    createProfile,
    submitFeedback,
  } = useWallet();

  // Load profile when wallet connects
  useEffect(() => {
    if (connected && account) {
      loadProfile();
    }
  }, [connected, account]);

  const loadProfile = async () => {
    if (!account) return;

    try {
      const exists = await aptosService.profileExists(account);

      if (exists) {
        const profile = await aptosService.getProfile(account);
        if (profile) {
          setUserProfile({
            wallet: account,
            nickname: profile.nickname,
            avatar: profile.avatarId.toString(),
            supportScore: profile.supportScore,
            opennessScore: profile.opennessScore,
          });
          setScreen("home");
        }
      } else {
        setScreen("avatar");
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    }
  };

  // const handleStart = () => {
  //   if (!walletInstalled) {
  //     setShowWalletNotInstalledModal(true);
  //   } else {
  //     setShowWalletModal(true);
  //   }
  // };
const handleStart = () => {
  if (connected) {
    // Wallet already connected → proceed immediately
    loadProfile();
    return;
  }

  if (!walletInstalled) {
    setShowWalletNotInstalledModal(true);
  } else {
    setShowWalletModal(true);
  }
};

  const handleWalletConnect = async (wallet: string) => {
    try {
      await connect();
      setShowWalletModal(false);
    } catch (error) {
      console.error("Failed to connect wallet:", error);
    }
  };

  const handleAvatarComplete = async (avatar: string, nickname: string) => {
    try {
      // Create profile on blockchain
      await createProfile(nickname, parseInt(avatar));

      // Wait a bit for blockchain to process
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Reload profile from blockchain to confirm
      await loadProfile();
    } catch (error) {
      console.error("Failed to create profile:", error);
      // Show error to user but still try to load profile
      await loadProfile();
    }
  };

  const handleNavigate = (
    section: "support" | "scribble" | "notes" | "profile",
  ) => {
    if (section === "support") {
      setScreen("support-list");
    } else if (section === "scribble") {
      setScreen("scribble-list");
    } else if (section === "notes") {
      setScreen("notes");
    } else if (section === "profile") {
      setScreen("profile");
    }
  };

  const handleRoomSelect = (
    roomId: string,
    sessionId: string,
    partnerNickname?: string,
    partnerAddress?: string,
  ) => {
    setSelectedRoom(roomId);

    // Room name mappings
    const roomNames: Record<string, string> = {
      "work-stress": "Work Stress",
      anxiety: "Anxiety & Overthinking",
      loneliness: "Loneliness & Connection",
      relationship: "Relationship Pain",
      motivation: "Life Direction & Motivation",
      listen: "I just need someone to listen",
      stress: "Draw Through Stress",
      wordless: "Express Without Words",
      healing: "Hope & Healing Colors",
      doodle: "Just Wanna Doodle",
    };

    setSessionInfo({
      partnerNickname: partnerNickname || "Partner",
      roomName: roomNames[roomId] || roomId,
      sessionId,
      partnerAddress: partnerAddress || account || "",
    });

    if (screen === "support-list") {
      setScreen("chat");
    } else if (screen === "scribble-list") {
      setScreen("scribble-room");
    }
  };

  const handleChatComplete = () => {
    setShowFeedbackModal(true);
  };

  const handleFeedback = async (
    rating: "positive" | "neutral" | "negative",
  ) => {
    // Map feedback to type: 1 = positive/supported, 2 = neutral/nice, 3 = negative/unsafe
    const feedbackTypeMap: Record<string, number> = {
      positive: 1,
      neutral: 2,
      negative: 3,
    };

    // Submit feedback to blockchain
    if (sessionInfo && account) {
      try {
        const sessionIdNum = parseInt(sessionInfo.sessionId.split(":")[2]) || 0;
        await submitFeedback(
          sessionInfo.partnerAddress,
          feedbackTypeMap[rating],
          sessionIdNum,
        );

        // Reload profile to get updated scores from blockchain
        await loadProfile();
      } catch (error) {
        console.error("Failed to submit feedback:", error);
      }
    }

    setShowFeedbackModal(false);
    setScreen("home");
  };

  const handleScribbleComplete = () => {
    setScreen("home");
  };

  return (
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

        {screen === "profile" && userProfile.nickname && (
          <UserProfile
            nickname={userProfile.nickname}
            supportScore={userProfile.supportScore}
            opennessScore={userProfile.opennessScore}
            totalSessions={0}
            avatar={userProfile.avatar}
            onBack={() => setScreen("home")}
          />
        )}

        {screen === "support-list" && (
          <SupportRoomList
            onBack={() => setScreen("home")}
            onSelectRoom={handleRoomSelect}
          />
        )}

        {screen === "chat" && sessionInfo && (
          <ChatRoom
            roomName={sessionInfo.roomName}
            partnerName={sessionInfo.partnerNickname}
            sessionId={sessionInfo.sessionId}
            onBack={() => setScreen("support-list")}
            onComplete={handleChatComplete}
          />
        )}

        {screen === "scribble-list" && (
          <ScribbleRoomList
            onBack={() => setScreen("home")}
            onSelectRoom={handleRoomSelect}
          />
        )}

        {screen === "scribble-room" && sessionInfo && (
          <ScribbleRoom
            roomName={sessionInfo.roomName}
            partnerName={sessionInfo.partnerNickname}
            sessionId={sessionInfo.sessionId}
            onBack={() => setScreen("scribble-list")}
            onComplete={handleScribbleComplete}
          />
        )}

        {screen === "notes" && (
          <NotesJournal onBack={() => setScreen("home")} />
        )}

        {/* <WalletConnectModal
          open={showWalletModal}
          onClose={() => setShowWalletModal(false)}
          onConnect={handleWalletConnect}
        /> */}
<WalletConnectModal
  open={showWalletModal}
  onClose={() => setShowWalletModal(false)}
/>

        <WalletNotInstalledModal
          open={showWalletNotInstalledModal}
          onClose={() => setShowWalletNotInstalledModal(false)}
        />

        <FeedbackModal
          open={showFeedbackModal}
          onClose={() => setShowFeedbackModal(false)}
          onFeedback={handleFeedback}
        />

        <Toaster />
      </TooltipProvider>
    </ThemeProvider>
  );
}


function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AptosWalletAdapterProvider autoConnect>
        <WalletProvider>
          <AppContent />
        </WalletProvider>
      </AptosWalletAdapterProvider>
    </QueryClientProvider>
  );
}

export default App;
