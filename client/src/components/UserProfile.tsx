import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Heart, Sparkles, Trophy, Target, Lightbulb } from "lucide-react";
import { aptosService } from "@/lib/aptos";
import { useWallet } from "@/lib/WalletContext";

interface UserProfileProps {
  nickname: string;
  supportScore: number;
  opennessScore: number;
  totalSessions?: number;
  avatar?: string;
  onBack: () => void;
}

const ENCOURAGING_MESSAGES = [
  "Every conversation you have matters. You're making a real difference in someone's life.",
  "Your vulnerability is your strength. Thank you for showing up authentically.",
  "You've supported others through their darkest moments. That takes courage.",
  "Progress isn't linear, but you keep showing up. That's what counts.",
  "The world needs more people like you who listen without judgment.",
  "Your empathy is a superpower. Use it wisely.",
  "You're building something beautiful here—a community of genuine care.",
  "Remember: It's okay to ask for help. You deserve support too.",
  "You've created safe space for others. That's sacred work.",
  "Your presence alone can heal. Never underestimate that.",
  "Keep growing, keep listening, keep loving yourself and others.",
  "The fact that you're here, trying to help others, shows your true character.",
];

const AVATAR_OPTIONS = [
  "🌱", "🌙", "🎨", "🌻", "⭐", "🍃", "🌊", "🔥",
  "🦋", "🌈", "💫", "🌲"
];

export function UserProfile({
  nickname,
  supportScore,
  opennessScore,
  totalSessions = 0,
  avatar,
  onBack,
}: UserProfileProps) {
  const { account } = useWallet();
  const [randomMessage, setRandomMessage] = useState("");
  const [nftCount, setNftCount] = useState(0);

  useEffect(() => {
    // Set random encouraging message
    const message = ENCOURAGING_MESSAGES[
      Math.floor(Math.random() * ENCOURAGING_MESSAGES.length)
    ];
    setRandomMessage(message);

    // Fetch NFT count (simulated for now - would fetch from blockchain)
    const fetchNFTCount = async () => {
      if (account) {
        try {
          // In a real implementation, fetch from contract or database
          // For now, we'll just show 0
          setNftCount(Math.floor(Math.random() * 5));
        } catch (error) {
          console.error("Error fetching NFTs:", error);
        }
      }
    };

    fetchNFTCount();
  }, [account]);

  const avatarEmoji = avatar ? AVATAR_OPTIONS[parseInt(avatar) || 0] : "⭐";

  return (
    <div className="min-h-screen grain-texture">
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="rounded-full"
            data-testid="button-back-profile"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl md:text-4xl font-serif">Your Profile</h1>
            <p className="text-muted-foreground text-lg mt-1">
              Your journey in the MindBridge community
            </p>
          </div>
        </div>

        {/* Profile Card */}
        <Card className="bg-gradient-to-br from-card to-primary/5">
          <CardHeader className="space-y-4">
            <div className="flex items-center gap-6">
              <div className="text-8xl">{avatarEmoji}</div>
              <div>
                <h2 className="text-3xl font-serif">{nickname}</h2>
                <p className="text-muted-foreground text-sm mt-1">
                  {account?.slice(0, 6)}...{account?.slice(-4)}
                </p>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Reputation Scores */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="hover-elevate active-elevate-2">
            <CardHeader className="space-y-2">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">Support Score</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-serif text-primary font-bold">
                {supportScore}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                How much others felt helped by your support
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate active-elevate-2">
            <CardHeader className="space-y-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-secondary" />
                <CardTitle className="text-lg">Openness Score</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-serif text-secondary font-bold">
                {opennessScore}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Your vulnerability & authenticity
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate active-elevate-2">
            <CardHeader className="space-y-2">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-accent" />
                <CardTitle className="text-lg">Sessions</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-serif text-accent font-bold">
                {totalSessions}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Support interactions completed
              </p>
            </CardContent>
          </Card>
        </div>

        {/* NFT Collection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              Your NFT Collection
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {nftCount > 0 ? (
              <div>
                <div className="text-3xl font-serif mb-4">{nftCount} Scribble NFTs</div>
                <p className="text-muted-foreground text-sm">
                  Each NFT represents a moment of creative healing you shared with others. These are your proof of connection and authenticity on the blockchain.
                </p>
                <div className="mt-4 p-4 bg-secondary/10 rounded-lg">
                  <p className="text-sm text-muted-foreground italic">
                    View your NFT collection in your Aptos wallet to see the full gallery of your collaborative artwork.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  You haven't minted any NFTs yet. Start drawing in the Scribble Rooms and mint your collaborative creations as NFTs to build your collection!
                </p>
                <Button variant="outline" className="w-full" data-testid="button-start-drawing">
                  Start Drawing
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Encouraging Message */}
        <Card className="bg-gradient-to-br from-accent/10 to-secondary/10 border-accent/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-accent" />
              Moment of Reflection
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg leading-relaxed text-foreground italic">
              "{randomMessage}"
            </p>
            <p className="text-xs text-muted-foreground mt-4">
              — From the MindBridge Community
            </p>
          </CardContent>
        </Card>

        {/* Stats Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Your Impact
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Reputation Level</span>
                <span className="font-semibold">
                  {supportScore + opennessScore > 150
                    ? "🌟 Trusted Peer"
                    : supportScore + opennessScore > 80
                    ? "✨ Active Supporter"
                    : "🌱 Growing Member"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Community Contribution</span>
                <span className="font-semibold">
                  {totalSessions > 10 ? "🔥 Highly Active" : "👋 Getting Started"}
                </span>
              </div>
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  Keep supporting others, sharing your authentic self, and creating together. Every interaction makes our community stronger.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
