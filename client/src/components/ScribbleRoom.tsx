import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Eraser, Download } from "lucide-react";
import { Card } from "@/components/ui/card";

interface ScribbleRoomProps {
  roomName: string;
  partnerName: string;
  onBack: () => void;
  onComplete: () => void;
}

export function ScribbleRoom({ roomName, partnerName, onBack, onComplete }: ScribbleRoomProps) {
  const [timeRemaining, setTimeRemaining] = useState(600);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState("#FFD666");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);

  const colors = [
    { name: "Gold", value: "#FFD666" },
    { name: "Terracotta", value: "#E89F71" },
    { name: "Sage", value: "#9FBC8F" },
    { name: "Sky", value: "#A8DADC" },
    { name: "Peach", value: "#FFB5A0" },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setTimeout(onComplete, 500);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;
    canvas.style.width = `${canvas.offsetWidth}px`;
    canvas.style.height = `${canvas.offsetHeight}px`;

    const context = canvas.getContext("2d");
    if (!context) return;

    context.scale(2, 2);
    context.lineCap = "round";
    context.strokeStyle = color;
    context.lineWidth = 5;
    contextRef.current = context;
  }, [color]);

  const startDrawing = ({ nativeEvent }: React.MouseEvent<HTMLCanvasElement>) => {
    const { offsetX, offsetY } = nativeEvent;
    if (!contextRef.current) return;
    contextRef.current.beginPath();
    contextRef.current.moveTo(offsetX, offsetY);
    setIsDrawing(true);
  };

  const draw = ({ nativeEvent }: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !contextRef.current) return;
    const { offsetX, offsetY } = nativeEvent;
    contextRef.current.lineTo(offsetX, offsetY);
    contextRef.current.stroke();
  };

  const stopDrawing = () => {
    if (!contextRef.current) return;
    contextRef.current.closePath();
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !contextRef.current) return;
    contextRef.current.clearRect(0, 0, canvas.width, canvas.height);
    console.log("Canvas cleared");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="h-screen flex flex-col grain-texture">
      {/* Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm flex-shrink-0">
        <div className="max-w-full mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <Button
                variant="ghost"
                size="icon"
                onClick={onBack}
                data-testid="button-back"
                className="rounded-full flex-shrink-0"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div className="min-w-0">
                <h2 className="font-serif text-xl truncate">{roomName}</h2>
                <p className="text-sm text-muted-foreground truncate">
                  with {partnerName} (anonymous)
                </p>
              </div>
            </div>
            <div className="text-center flex-shrink-0">
              <div className="text-2xl font-serif tabular-nums">
                {formatTime(timeRemaining)}
              </div>
              <p className="text-xs text-muted-foreground">remaining</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4 overflow-hidden">
        {/* Canvas Area */}
        <div className="flex-1 flex flex-col min-h-0">
          <Card className="flex-1 p-4 overflow-hidden">
            <canvas
              ref={canvasRef}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              className="w-full h-full bg-background/50 rounded-xl cursor-crosshair"
              data-testid="canvas-drawing"
            />
          </Card>
        </div>

        {/* Controls Sidebar - Floats on mobile, fixed on desktop */}
        <div className="lg:w-72 flex flex-col gap-4 h-fit">
          {/* Color Picker */}
          <Card className="p-4 space-y-4">
            <h3 className="font-serif text-lg">Colors</h3>
            <div className="grid grid-cols-5 lg:grid-cols-1 gap-2">
              {colors.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setColor(c.value)}
                  className={`aspect-square rounded-xl transition-all hover-elevate ${
                    color === c.value ? "ring-2 ring-foreground scale-110" : ""
                  }`}
                  style={{ backgroundColor: c.value }}
                  data-testid={`button-color-${c.name.toLowerCase()}`}
                  title={c.name}
                />
              ))}
            </div>
          </Card>

          {/* Actions */}
          <Card className="p-4 space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start gap-3"
              onClick={clearCanvas}
              data-testid="button-clear"
            >
              <Eraser className="h-4 w-4" />
              Clear Canvas
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-3"
              onClick={() => console.log("Download artwork")}
              data-testid="button-download"
            >
              <Download className="h-4 w-4" />
              Save Artwork
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
