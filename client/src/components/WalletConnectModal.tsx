import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Wallet } from "lucide-react";

interface WalletConnectModalProps {
  open: boolean;
  onClose: () => void;
  onConnect: (wallet: string) => void;
}

const wallets = [
  { name: "Petra Wallet", id: "petra" },
  { name: "Martian", id: "martian" },
  { name: "Fewcha", id: "fewcha" },
];

export function WalletConnectModal({
  open,
  onClose,
  onConnect,
}: WalletConnectModalProps) {
  const handleConnect = (walletId: string) => {
    console.log("Connecting to", walletId);
    onConnect(walletId);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md grain-texture">
        <DialogHeader className="space-y-4">
          <div className="mx-auto bg-primary/10 p-4 rounded-full">
            <Wallet className="h-8 w-8 text-primary" />
          </div>
          <DialogTitle className="text-2xl text-center">
            Connect Wallet to Continue
          </DialogTitle>
          <DialogDescription className="text-center text-base">
            Your identity stays anonymous
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-3 pt-4">
          {wallets.map((wallet) => (
            <Button
              key={wallet.id}
              variant="outline"
              className="w-full justify-center py-6 text-base hover-elevate"
              onClick={() => handleConnect(wallet.id)}
              data-testid={`button-wallet-${wallet.id}`}
            >
              {wallet.name}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
