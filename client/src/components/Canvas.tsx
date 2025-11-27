import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, Trash2, Sparkles, Maximize2 } from "lucide-react";

interface Stroke {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  color: string;
  width: number;
  isEraser: boolean;
}

interface CanvasProps {
  roomId: string;
  isCollaborative: boolean;
  onStrokeAdded?: (stroke: Stroke) => void;
  onRemoteStroke?: (stroke: Stroke) => void;
  onSave?: (imageData: string) => void;
  strokes?: Stroke[];
}

const COLORS = [
  "#000000", // black
  "#FFFFFF", // white
  "#FF6B6B", // red
  "#4ECDC4", // teal
  "#FFE66D", // yellow
  "#95E1D3", // mint
  "#F38181", // pink
  "#AA96DA", // purple
  "#FCBAD3", // light pink
  "#A8D8EA", // light blue
  "#FFB6C1", // pale pink
  "#F0A500", // gold
];

export function Canvas({
  roomId,
  isCollaborative,
  onStrokeAdded,
  onRemoteStroke,
  onSave,
  strokes = [],
}: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [selectedColor, setSelectedColor] = useState("#000000");
  const [isEraser, setIsEraser] = useState(false);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth > 768);
  const [lineWidth, setLineWidth] = useState(3);

  // Redraw all strokes on canvas
  const redrawCanvas = (allStrokes: Stroke[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    allStrokes.forEach((stroke) => {
      ctx.strokeStyle = stroke.isEraser ? "#FFFFFF" : stroke.color;
      ctx.lineWidth = stroke.isEraser ? stroke.width * 3 : stroke.width;

      if (stroke.isEraser) {
        ctx.globalCompositeOperation = "destination-out";
      } else {
        ctx.globalCompositeOperation = "source-over";
      }

      ctx.beginPath();
      ctx.moveTo(stroke.x0, stroke.y0);
      ctx.lineTo(stroke.x1, stroke.y1);
      ctx.stroke();
    });

    ctx.globalCompositeOperation = "source-over";
  };

  useEffect(() => {
    redrawCanvas(strokes);
  }, [strokes]);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth > 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x1 = e.clientX - rect.left;
    const y1 = e.clientY - rect.top;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Get previous stroke for x0, y0
    if (strokes.length === 0) return;
    const lastStroke = strokes[strokes.length - 1];

    const stroke: Stroke = {
      x0: lastStroke.x1,
      y0: lastStroke.y1,
      x1,
      y1,
      color: isEraser ? "#FFFFFF" : selectedColor,
      width: lineWidth,
      isEraser,
    };

    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = isEraser ? lineWidth * 3 : lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (isEraser) {
      ctx.globalCompositeOperation = "destination-out";
    } else {
      ctx.globalCompositeOperation = "source-over";
    }

    ctx.beginPath();
    ctx.moveTo(stroke.x0, stroke.y0);
    ctx.lineTo(stroke.x1, stroke.y1);
    ctx.stroke();

    ctx.globalCompositeOperation = "source-over";

    onStrokeAdded?.(stroke);
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `drawing-${Date.now()}.png`;
    link.click();

    onSave?.(canvas.toDataURL("image/png"));
  };

  const handleFullscreen = () => {
    canvasRef.current?.requestFullscreen();
  };

  return (
    <div className="flex flex-col gap-4 w-full h-full">
      {/* Canvas */}
      <div className="flex-1 rounded-lg overflow-hidden border border-border bg-white/50">
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="w-full h-full cursor-crosshair"
          data-testid="canvas-drawing"
        />
      </div>

      {/* Controls */}
      <div className="space-y-4">
        {/* Color Palette */}
        <div>
          <label className="text-sm font-medium mb-2 block">Colors</label>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((color) => (
              <button
                key={color}
                onClick={() => {
                  setSelectedColor(color);
                  setIsEraser(false);
                }}
                className={`w-8 h-8 rounded-full border-2 transition-transform ${
                  selectedColor === color && !isEraser
                    ? "border-foreground scale-110"
                    : "border-border"
                }`}
                style={{ backgroundColor: color }}
                data-testid={`button-color-${color.slice(1)}`}
                title={color}
              />
            ))}
          </div>
        </div>

        {/* Eraser (Desktop Only) */}
        {isDesktop && (
          <div>
            <Button
              onClick={() => setIsEraser(!isEraser)}
              variant={isEraser ? "default" : "outline"}
              size="sm"
              data-testid="button-eraser"
            >
              Eraser
            </Button>
          </div>
        )}

        {/* Line Width */}
        <div>
          <label className="text-sm font-medium mb-2 block">Line Width</label>
          <input
            type="range"
            min="1"
            max="20"
            value={lineWidth}
            onChange={(e) => setLineWidth(Number(e.target.value))}
            className="w-full"
            data-testid="slider-linewidth"
          />
          <span className="text-xs text-muted-foreground">{lineWidth}px</span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 flex-wrap">
          <Button
            onClick={handleDownload}
            variant="default"
            size="sm"
            className="gap-2"
            data-testid="button-download"
          >
            <Download className="h-4 w-4" />
            Download
          </Button>

          <Button
            onClick={() => {
              handleClear();
              onSave?.(canvasRef.current?.toDataURL("image/png") || "");
            }}
            variant="outline"
            size="sm"
            className="gap-2"
            data-testid="button-clear"
          >
            <Trash2 className="h-4 w-4" />
            Clear
          </Button>

          {isDesktop && (
            <Button
              onClick={handleFullscreen}
              variant="outline"
              size="sm"
              className="gap-2"
              data-testid="button-fullscreen"
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          )}

          <Button
            onClick={() => onSave?.(canvasRef.current?.toDataURL("image/png") || "")}
            variant="default"
            size="sm"
            className="gap-2 ml-auto"
            data-testid="button-mint"
          >
            <Sparkles className="h-4 w-4" />
            Mint NFT
          </Button>
        </div>

        {/* Collaboration Info */}
        {isCollaborative && (
          <p className="text-xs text-muted-foreground italic">
            Drawing together - changes sync in real-time
          </p>
        )}
      </div>
    </div>
  );
}
