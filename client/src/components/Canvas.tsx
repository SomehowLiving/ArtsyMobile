import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Download,
  Trash2,
  Maximize2,
  Palette,
  Eraser,
  Minus,
  Plus,
} from "lucide-react";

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
  "#FF6B6B", // red
  "#4ECDC4", // teal
  "#FFE66D", // yellow
  "#95E1D3", // mint
  "#F38181", // pink
  "#AA96DA", // purple
  "#FCBAD3", // light pink
  "#A8D8EA", // light blue
  "#F0A500", // gold
  "#FFFFFF", // white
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
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [selectedColor, setSelectedColor] = useState("#000000");
  const [isEraser, setIsEraser] = useState(false);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth > 768);
  const [lineWidth, setLineWidth] = useState(3);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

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

  // Resize canvas to fill container - FIXED: removed strokes dependency
  useEffect(() => {
    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      // Store current strokes before resizing
      const currentStrokes = [...strokes];

      // Set display size
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      // Set actual size in memory (scaled for retina displays)
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      // Scale context for retina displays
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.scale(dpr, dpr);
        ctxRef.current = ctx;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        // Redraw after resize
        redrawCanvas(currentStrokes);
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    return () => window.removeEventListener("resize", resizeCanvas);
  }, []); // FIXED: Empty dependency array

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth > 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();

    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCoordinates(e);
    if (!coords) return;

    setIsDrawing(true);
    lastPosRef.current = coords;

    const ctx = ctxRef.current;
    if (ctx) {
      ctx.strokeStyle = isEraser ? "#FFFFFF" : selectedColor;
      ctx.lineWidth = isEraser ? lineWidth * 3 : lineWidth;

      if (isEraser) {
        ctx.globalCompositeOperation = "destination-out";
      } else {
        ctx.globalCompositeOperation = "source-over";
      }

      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !lastPosRef.current) return;

    const coords = getCoordinates(e);
    if (!coords) return;

    const ctx = ctxRef.current;
    if (!ctx) return;

    // FIXED: Use lineTo for smooth continuous drawing
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();

    const stroke: Stroke = {
      x0: lastPosRef.current.x,
      y0: lastPosRef.current.y,
      x1: coords.x,
      y1: coords.y,
      color: isEraser ? "#FFFFFF" : selectedColor,
      width: lineWidth,
      isEraser,
    };

    lastPosRef.current = coords;
    onStrokeAdded?.(stroke);
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;

    setIsDrawing(false);
    lastPosRef.current = null;

    const ctx = ctxRef.current;
    if (ctx) {
      ctx.globalCompositeOperation = "source-over";
    }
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
    link.download = `scribble-${Date.now()}.png`;
    link.click();

    onSave?.(canvas.toDataURL("image/png"));
  };

  const handleFullscreen = () => {
    containerRef.current?.requestFullscreen();
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const touch = e.touches[0];
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const coords = {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top,
    };

    setIsDrawing(true);
    lastPosRef.current = coords;

    const ctx = ctxRef.current;
    if (ctx) {
      ctx.strokeStyle = isEraser ? "#FFFFFF" : selectedColor;
      ctx.lineWidth = isEraser ? lineWidth * 3 : lineWidth;

      if (isEraser) {
        ctx.globalCompositeOperation = "destination-out";
      } else {
        ctx.globalCompositeOperation = "source-over";
      }

      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!isDrawing || !lastPosRef.current) return;

    const touch = e.touches[0];
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const coords = {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top,
    };

    const ctx = ctxRef.current;
    if (!ctx) return;

    // FIXED: Use lineTo for smooth continuous drawing
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();

    const stroke: Stroke = {
      x0: lastPosRef.current.x,
      y0: lastPosRef.current.y,
      x1: coords.x,
      y1: coords.y,
      color: isEraser ? "#FFFFFF" : selectedColor,
      width: lineWidth,
      isEraser,
    };

    lastPosRef.current = coords;
    onStrokeAdded?.(stroke);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    handleMouseUp();
  };

  return (
    <div className="flex flex-col lg:flex-row gap-3 w-full h-full overflow-hidden">
      {/* Desktop Sidebar - Left */}
      {isDesktop && (
        <div className="w-20 flex flex-col gap-3 bg-card/80 backdrop-blur-sm rounded-xl p-3 shadow-sm border flex-shrink-0">
          {/* Color Palette */}
          <div className="flex flex-col gap-2">
            <div className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1">
              <Palette className="h-3 w-3" />
            </div>
            {COLORS.map((color) => (
              <button
                key={color}
                onClick={() => {
                  setSelectedColor(color);
                  setIsEraser(false);
                }}
                className={`w-12 h-12 rounded-lg transition-all hover:scale-110 flex-shrink-0 ${
                  selectedColor === color && !isEraser
                    ? "ring-2 ring-offset-2 ring-primary scale-110"
                    : "hover:ring-2 hover:ring-muted"
                } ${color === "#FFFFFF" ? "border" : ""}`}
                style={{ backgroundColor: color }}
                data-testid={`button-color-${color.slice(1)}`}
                title={color}
              />
            ))}
          </div>

          <div className="h-px bg-border my-2 flex-shrink-0" />

          {/* Eraser */}
          <Button
            onClick={() => setIsEraser(!isEraser)}
            variant={isEraser ? "default" : "outline"}
            size="icon"
            className="w-12 h-12 flex-shrink-0"
            data-testid="button-eraser"
            title="Eraser"
          >
            <Eraser className="h-5 w-5" />
          </Button>

          {/* Brush Size Controls */}
          <div className="flex flex-col gap-2 items-center flex-shrink-0">
            <Button
              onClick={() => setLineWidth(Math.min(lineWidth + 2, 20))}
              variant="outline"
              size="icon"
              className="w-12 h-12"
              disabled={lineWidth >= 20}
            >
              <Plus className="h-4 w-4" />
            </Button>
            <div className="text-xs font-medium text-muted-foreground">
              {lineWidth}px
            </div>
            <Button
              onClick={() => setLineWidth(Math.max(lineWidth - 2, 1))}
              variant="outline"
              size="icon"
              className="w-12 h-12"
              disabled={lineWidth <= 1}
            >
              <Minus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Canvas Area */}
      <div className="flex-1 flex flex-col gap-3 min-h-0 min-w-0 overflow-hidden">
        {/* Canvas */}
        <div
          ref={containerRef}
          className="flex-1 rounded-xl overflow-hidden bg-white shadow-lg border"
        >
          <canvas
            ref={canvasRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="cursor-crosshair touch-none"
            data-testid="canvas-drawing"
          />
        </div>

        {/* Mobile Controls */}
        {!isDesktop && (
          <div className="bg-card/80 backdrop-blur-sm rounded-xl p-3 shadow-sm border flex-shrink-0">
            {/* Color Picker Toggle */}
            <div className="flex items-center gap-2 mb-3">
              <Button
                onClick={() => setShowColorPicker(!showColorPicker)}
                variant="outline"
                className="gap-2"
              >
                <Palette className="h-4 w-4" />
                <div
                  className="w-6 h-6 rounded border-2"
                  style={{
                    backgroundColor: isEraser
                      ? "hsl(var(--muted))"
                      : selectedColor,
                  }}
                />
              </Button>

              <Button
                onClick={() => setIsEraser(!isEraser)}
                variant={isEraser ? "default" : "outline"}
                size="icon"
                data-testid="button-eraser"
              >
                <Eraser className="h-4 w-4" />
              </Button>

              {/* Brush Size */}
              <div className="flex items-center gap-2 ml-auto">
                <Button
                  onClick={() => setLineWidth(Math.max(lineWidth - 2, 1))}
                  variant="outline"
                  size="icon"
                  className="h-9 w-9"
                  disabled={lineWidth <= 1}
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <span className="text-sm font-medium w-10 text-center">
                  {lineWidth}px
                </span>
                <Button
                  onClick={() => setLineWidth(Math.min(lineWidth + 2, 20))}
                  variant="outline"
                  size="icon"
                  className="h-9 w-9"
                  disabled={lineWidth >= 20}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>

            {/* Color Grid */}
            {showColorPicker && (
              <div className="grid grid-cols-6 gap-2 mb-3">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => {
                      setSelectedColor(color);
                      setIsEraser(false);
                      setShowColorPicker(false);
                    }}
                    className={`w-full aspect-square rounded-lg transition-all ${
                      selectedColor === color && !isEraser
                        ? "ring-2 ring-offset-2 ring-primary scale-110"
                        : ""
                    } ${color === "#FFFFFF" ? "border" : ""}`}
                    style={{ backgroundColor: color }}
                    data-testid={`button-color-${color.slice(1)}`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="bg-card/80 backdrop-blur-sm rounded-xl p-3 shadow-sm border flex-shrink-0">
          <div className="flex gap-2 flex-wrap justify-between">
            <div className="flex gap-2">
              <Button
                onClick={handleClear}
                variant="outline"
                size={isDesktop ? "default" : "sm"}
                className="gap-2"
                data-testid="button-clear"
              >
                <Trash2 className="h-4 w-4" />
                {isDesktop && "Clear"}
              </Button>

              <Button
                onClick={handleDownload}
                variant="outline"
                size={isDesktop ? "default" : "sm"}
                className="gap-2"
                data-testid="button-download"
              >
                <Download className="h-4 w-4" />
                {isDesktop && "Download"}
              </Button>

              {isDesktop && (
                <Button
                  onClick={handleFullscreen}
                  variant="outline"
                  size="default"
                  className="gap-2"
                  data-testid="button-fullscreen"
                >
                  <Maximize2 className="h-4 w-4" />
                  Fullscreen
                </Button>
              )}
            </div>
          </div>

          {/* Collaboration Info */}
          {isCollaborative && (
            <p className="text-xs text-muted-foreground italic mt-2 text-center">
              ✨ Drawing together - changes sync in real-time
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
