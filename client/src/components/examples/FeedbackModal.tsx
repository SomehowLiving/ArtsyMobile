import { useState } from "react";
import { ThemeProvider } from "../ThemeProvider";
import { FeedbackModal } from "../FeedbackModal";
import { Button } from "@/components/ui/button";

export default function FeedbackModalExample() {
  const [open, setOpen] = useState(true);

  return (
    <ThemeProvider>
      <div className="p-8 grain-texture min-h-screen">
        <Button onClick={() => setOpen(true)}>Open Feedback</Button>
        <FeedbackModal
          open={open}
          onClose={() => setOpen(false)}
          onFeedback={(rating) => console.log("Rating:", rating)}
        />
      </div>
    </ThemeProvider>
  );
}
