import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Heart, ThumbsUp, X } from "lucide-react";

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
  onFeedback: (rating: "positive" | "neutral" | "negative") => void;
}

export function FeedbackModal({ open, onClose, onFeedback }: FeedbackModalProps) {
  const handleFeedback = (rating: "positive" | "neutral" | "negative") => {
    console.log("Feedback:", rating);
    onFeedback(rating);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md grain-texture">
        <DialogHeader className="space-y-4">
          <DialogTitle className="text-2xl text-center">
            How did the conversation feel?
          </DialogTitle>
          <DialogDescription className="text-center text-base">
            Your rating improves matching and helps the platform stay kind
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 pt-4">
          <Button
            variant="outline"
            className="w-full justify-start gap-4 py-8 text-base hover-elevate group"
            onClick={() => handleFeedback("positive")}
            data-testid="button-feedback-positive"
          >
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <Heart className="h-6 w-6 text-primary" />
            </div>
            <span>I felt heard & supported</span>
          </Button>

          <Button
            variant="outline"
            className="w-full justify-start gap-4 py-8 text-base hover-elevate group"
            onClick={() => handleFeedback("neutral")}
            data-testid="button-feedback-neutral"
          >
            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
              <ThumbsUp className="h-6 w-6 text-accent" />
            </div>
            <span>Nice talk</span>
          </Button>

          <Button
            variant="outline"
            className="w-full justify-start gap-4 py-8 text-base hover-elevate group"
            onClick={() => handleFeedback("negative")}
            data-testid="button-feedback-negative"
          >
            <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center group-hover:bg-destructive/20 transition-colors">
              <X className="h-6 w-6 text-destructive" />
            </div>
            <span>Didn't feel safe / didn't connect</span>
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground pt-2">
          The other person cannot see your rating
        </p>
      </DialogContent>
    </Dialog>
  );
}
