import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, Palette, BookOpen, Heart, Bell, User } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

interface HomeHubProps {
  nickname: string;
  supportScore: number;
  opennessScore: number;
  onNavigate: (section: "support" | "scribble" | "notes" | "profile") => void;
}

export function HomeHub({
  nickname,
  supportScore,
  opennessScore,
  onNavigate,
}: HomeHubProps) {
  return (
    <div className="min-h-screen grain-texture">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-serif">
              Hello, {nickname}
            </h1>
            <p className="text-muted-foreground text-lg mt-2">
              How would you like to feel today?
            </p>
          </div>
          <ThemeToggle />
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          <Card
            className="cursor-pointer hover-elevate active-elevate-2 transition-all"
            onClick={() => onNavigate("support")}
            data-testid="card-support-rooms"
          >
            <CardHeader className="space-y-4">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                <MessageCircle className="h-7 w-7 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl">Support Rooms</CardTitle>
                <CardDescription className="text-base mt-2">
                  Talk & Vent
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Connect with someone who listens
              </p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover-elevate active-elevate-2 transition-all"
            onClick={() => onNavigate("scribble")}
            data-testid="card-scribble-rooms"
          >
            <CardHeader className="space-y-4">
              <div className="w-14 h-14 rounded-full bg-secondary/10 flex items-center justify-center">
                <Palette className="h-7 w-7 text-secondary" />
              </div>
              <div>
                <CardTitle className="text-2xl">Scribble Rooms</CardTitle>
                <CardDescription className="text-base mt-2">
                  Draw & Talk
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Express yourself through art
              </p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover-elevate active-elevate-2 transition-all"
            onClick={() => onNavigate("notes")}
            data-testid="card-notes"
          >
            <CardHeader className="space-y-4">
              <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center">
                <BookOpen className="h-7 w-7 text-accent" />
              </div>
              <div>
                <CardTitle className="text-2xl">Notes</CardTitle>
                <CardDescription className="text-base mt-2">
                  Private Diary
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Reflect on your journey
              </p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover-elevate active-elevate-2 transition-all"
            onClick={() => onNavigate("profile")}
            data-testid="card-profile"
          >
            <CardHeader className="space-y-4">
              <div className="w-14 h-14 rounded-full bg-purple/10 flex items-center justify-center">
                <User className="h-7 w-7 text-purple-500" />
              </div>
              <div>
                <CardTitle className="text-2xl">Profile</CardTitle>
                <CardDescription className="text-base mt-2">
                  Your Reputation
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                View your achievements & NFTs
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-gradient-to-br from-card to-primary/5">
          <CardHeader>
            <CardTitle className="text-xl">Your Reputation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-around">
              <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <Heart className="h-6 w-6 text-primary" />
                  <span className="text-3xl font-serif">{supportScore}</span>
                </div>
                <p className="text-sm text-muted-foreground">Support Score</p>
              </div>
              <div className="h-12 w-px bg-border" />
              <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <Bell className="h-6 w-6 text-accent" />
                  <span className="text-3xl font-serif">{opennessScore}</span>
                </div>
                <p className="text-sm text-muted-foreground">Openness Score</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
