import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertCircle, ExternalLink } from "lucide-react";

interface WalletNotInstalledModalProps {
  open: boolean;
  onClose: () => void;
}

export function WalletNotInstalledModal({
  open,
  onClose,
}: WalletNotInstalledModalProps) {
  const walletLinks = [
    {
      name: "Petra Wallet",
      url: "https://petra.app/",
      chrome: "https://chromewebstore.google.com/detail/petra-wallet/ejjldelecnbitjlmnflnnjphlmelehlhkh",
    },
    {
      name: "Martian",
      url: "https://martianwallet.com/",
      chrome: "https://chromewebstore.google.com/detail/martian-wallet-aptos-nft/efbglgofoippbgcjepnhiblaibcnclgp",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md grain-texture">
        <DialogHeader className="space-y-4">
          <div className="mx-auto bg-destructive/10 p-4 rounded-full">
            <AlertCircle className="h-8 w-8 text-destructive" />
          </div>
          <DialogTitle className="text-2xl text-center">
            Wallet Extension Not Found
          </DialogTitle>
          <DialogDescription className="text-center text-base">
            To use Empath Haven, you need to install an Aptos wallet extension
            in your browser.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 pt-4">
          {walletLinks.map((wallet) => (
            <div key={wallet.name} className="space-y-2">
              <h3 className="font-serif text-sm font-semibold">{wallet.name}</h3>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 justify-between gap-2 text-xs"
                  onClick={() => window.open(wallet.chrome, "_blank")}
                  data-testid={`button-install-${wallet.name.toLowerCase()}`}
                >
                  Install Extension
                  <ExternalLink className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1 justify-between gap-2 text-xs"
                  onClick={() => window.open(wallet.url, "_blank")}
                  data-testid={`button-learn-${wallet.name.toLowerCase()}`}
                >
                  Learn More
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t">
          <p className="text-xs text-muted-foreground text-center mb-4">
            After installing, refresh this page and try connecting again.
          </p>
          <Button
            onClick={onClose}
            className="w-full"
            data-testid="button-close-wallet-modal"
          >
            I'll Install Now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
