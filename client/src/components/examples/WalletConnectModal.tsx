import { useState } from "react";
import { ThemeProvider } from "../ThemeProvider";
import { WalletConnectModal } from "../WalletConnectModal";
import { Button } from "@/components/ui/button";

export default function WalletConnectModalExample() {
  const [open, setOpen] = useState(true);
  
  return (
    <ThemeProvider>
      <div className="p-8 grain-texture min-h-screen">
        <Button onClick={() => setOpen(true)}>Open Modal</Button>
        <WalletConnectModal
          open={open}
          onClose={() => setOpen(false)}
          onConnect={(wallet) => console.log("Connected:", wallet)}
        />
      </div>
    </ThemeProvider>
  );
}
