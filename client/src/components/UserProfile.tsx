import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Heart, Sparkles, Trophy, Plus, Download, Loader2 } from "lucide-react";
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

interface NFT {
  id: string;
  title: string;
  imageUrl: string | null;
  collaborative: boolean;
  created: string;
}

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
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNFTs = async () => {
      if (account) {
        try {
          setLoading(true);
          const userNFTs = await aptosService.getUserNFTs(account);
          setNfts(userNFTs);
        } catch (error) {
          console.error("Error fetching NFTs:", error);
          setNfts([]);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchNFTs();
  }, [account]);

  const avatarEmoji = avatar ? AVATAR_OPTIONS[parseInt(avatar) || 0] : "⭐";
  const collaborativeCount = nfts.filter(n => n.collaborative).length;
  const soloCount = nfts.filter(n => !n.collaborative).length;

  return (
    <div className="min-h-screen grain-texture">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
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
            <div className="flex items-center gap-4">
              <div className="text-6xl">{avatarEmoji}</div>
              <div>
                <h1 className="text-3xl md:text-4xl font-serif">{nickname}</h1>
                <p className="text-muted-foreground text-sm mt-1">
                  {account?.slice(0, 6)}...{account?.slice(-4)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Gallery Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl md:text-3xl font-serif">Your NFT Gallery</h2>
              <p className="text-muted-foreground mt-1">
                {nfts.length} {nfts.length === 1 ? "drawing" : "drawings"} •{" "}
                <span className="text-secondary">{collaborativeCount} collaborative</span> •{" "}
                <span className="text-accent">{soloCount} solo</span>
              </p>
            </div>
          </div>

          {loading ? (
            <Card className="p-8 text-center">
              <Loader2 className="h-12 w-12 animate-spin mx-auto text-muted-foreground" />
              <p className="text-muted-foreground mt-4">Loading your NFT collection...</p>
            </Card>
          ) : nfts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {nfts.map((nft) => (
                <Card
                  key={nft.id}
                  className="overflow-hidden hover-elevate active-elevate-2 cursor-pointer flex flex-col"
                  data-testid={`card-nft-${nft.id}`}
                >
                  {/* NFT Image */}
                  <div className="aspect-square bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center relative overflow-hidden">
                    {nft.imageUrl ? (
                      <img
                        src={aptosService.getIPFSUrl(nft.imageUrl)}
                        alt={nft.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "";
                        }}
                      />
                    ) : (
                      <div className="text-center">
                        <Sparkles className="h-12 w-12 mx-auto text-primary/40 mb-2" />
                        <p className="text-xs text-muted-foreground">NFT Artwork</p>
                      </div>
                    )}
                  </div>

                  {/* NFT Info */}
                  <CardContent className="pt-4 space-y-3 flex-1">
                    <div>
                      <h3 className="font-serif text-lg">{nft.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        {nft.collaborative ? "🤝 Collaborative" : "✨ Solo"}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground">{nft.created}</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      data-testid={`button-view-nft-${nft.id}`}
                    >
                      <Download className="h-3 w-3 mr-2" />
                      View on Aptos
                    </Button>
                  </CardContent>
                </Card>
              ))}

              {/* Add New Drawing Card */}
              <Card className="hover-elevate active-elevate-2 cursor-pointer border-dashed flex items-center justify-center min-h-64">
                <Button
                  variant="ghost"
                  className="flex flex-col items-center gap-2 h-full w-full"
                  data-testid="button-create-nft"
                >
                  <Plus className="h-8 w-8" />
                  <span>Create New Drawing</span>
                </Button>
              </Card>
            </div>
          ) : (
            <Card className="p-8 text-center space-y-4">
              <div className="flex justify-center">
                <Sparkles className="h-16 w-16 text-muted-foreground/30" />
              </div>
              <div>
                <h3 className="font-serif text-xl mb-2">No NFTs Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start creating in the Scribble Rooms to build your gallery
                </p>
              </div>
              <Button className="mx-auto" data-testid="button-start-drawing">
                <Plus className="h-4 w-4 mr-2" />
                Start Drawing
              </Button>
            </Card>
          )}
        </div>

        {/* Stats Bar - Compact Below Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Heart className="h-4 w-4 text-primary" />
                Support Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-serif font-bold text-primary">
                {supportScore}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                from peer feedback
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-secondary" />
                Openness Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-serif font-bold text-secondary">
                {opennessScore}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                your vulnerability
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Trophy className="h-4 w-4 text-accent" />
                Sessions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-serif font-bold text-accent">
                {totalSessions}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                support interactions
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
