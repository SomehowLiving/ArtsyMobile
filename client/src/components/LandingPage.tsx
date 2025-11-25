import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import heroImage from "@assets/generated_images/sunflower_field_landing_hero.png";

interface LandingPageProps {
  onStart: () => void;
}

export function LandingPage({ onStart }: LandingPageProps) {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(42, 36, 25, 0.4), rgba(42, 36, 25, 0.6)), url(${heroImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="max-w-2xl space-y-8">
          <Sparkles className="h-16 w-16 mx-auto text-primary" />
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif text-white">
            Empath Haven
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 font-light leading-relaxed">
            A place to talk, be heard, create, and feel better — privately, kindly, and without judgment
          </p>
          
          <div className="pt-4">
            <Button
              size="lg"
              onClick={onStart}
              data-testid="button-start"
              className="text-lg px-8 py-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-105 active:scale-95"
            >
              Start Now
            </Button>
          </div>
          
          <p className="text-sm text-white/70">
            No signup, no phone number needed
          </p>
        </div>
      </div>
    </div>
  );
}
