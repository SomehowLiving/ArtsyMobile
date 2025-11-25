import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import foxAvatar from "@assets/generated_images/fox_avatar_icon.png";
import pandaAvatar from "@assets/generated_images/panda_avatar_icon.png";
import leafAvatar from "@assets/generated_images/leaf_avatar_icon.png";
import moonAvatar from "@assets/generated_images/moon_avatar_icon.png";
import whaleAvatar from "@assets/generated_images/whale_avatar_icon.png";
import crystalAvatar from "@assets/generated_images/crystal_avatar_icon.png";

interface AvatarPickerProps {
  onComplete: (avatar: string, nickname: string) => void;
}

const avatars = [
  { id: "fox", src: foxAvatar, label: "Fox" },
  { id: "panda", src: pandaAvatar, label: "Panda" },
  { id: "leaf", src: leafAvatar, label: "Leaf" },
  { id: "moon", src: moonAvatar, label: "Moon" },
  { id: "whale", src: whaleAvatar, label: "Whale" },
  { id: "crystal", src: crystalAvatar, label: "Crystal" },
];

export function AvatarPicker({ onComplete }: AvatarPickerProps) {
  const [selectedAvatar, setSelectedAvatar] = useState<string>("fox");
  const [nickname, setNickname] = useState("");

  const handleContinue = () => {
    if (nickname.trim()) {
      onComplete(selectedAvatar, nickname);
    }
  };

  return (
    <div className="min-h-screen grain-texture flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-4xl md:text-5xl font-serif">
            Create Your Anonymous Space
          </h1>
          <p className="text-muted-foreground text-lg">
            Pick an avatar and choose your nickname
          </p>
        </div>

        <div className="space-y-8">
          <div className="space-y-4">
            <Label className="text-lg">Pick an avatar</Label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
              {avatars.map((avatar) => (
                <button
                  key={avatar.id}
                  onClick={() => setSelectedAvatar(avatar.id)}
                  className={`aspect-square rounded-2xl p-3 transition-all hover-elevate ${
                    selectedAvatar === avatar.id
                      ? "bg-primary/20 ring-2 ring-primary scale-105"
                      : "bg-card"
                  }`}
                  data-testid={`button-avatar-${avatar.id}`}
                >
                  <img
                    src={avatar.src}
                    alt={avatar.label}
                    className="w-full h-full object-contain"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Label htmlFor="nickname" className="text-lg">
              Nickname
            </Label>
            <Input
              id="nickname"
              placeholder="MidnightFern"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="text-lg py-6 rounded-2xl"
              data-testid="input-nickname"
            />
            <p className="text-sm text-muted-foreground">
              Choose something that feels right to you
            </p>
          </div>

          <Button
            size="lg"
            onClick={handleContinue}
            disabled={!nickname.trim()}
            className="w-full py-6 text-lg rounded-2xl"
            data-testid="button-continue"
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
