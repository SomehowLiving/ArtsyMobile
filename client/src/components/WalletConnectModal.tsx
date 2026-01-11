import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Wallet } from "lucide-react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";

interface WalletConnectModalProps {
  open: boolean;
  onClose: () => void;
}

export function WalletConnectModal({ open, onClose }: WalletConnectModalProps) {
  const { wallets, connect } = useWallet();

  const handleConnect = async (walletName: any) => {
    try {
      await connect(walletName);
      onClose();
    } catch (error) {
      console.error("Failed to connect wallet:", error);
    }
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

        <div className="space-y-3 pt-6">
          {wallets?.map((wallet) => (
            <Button
              key={wallet.name}
              variant="outline"
              className="w-full justify-center py-6 text-base hover-elevate"
              onClick={() => handleConnect(wallet.name)}
              data-testid={`button-wallet-${wallet.name}`}
            >
              <img src={wallet.icon} alt={wallet.name} className="h-5 w-5 mr-2" />
              {wallet.name}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
