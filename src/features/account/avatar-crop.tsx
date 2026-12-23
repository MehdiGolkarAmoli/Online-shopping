"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Let the user select a square region and export it as a bounded PNG.
export function AvatarCrop({
  source,
  onApply,
  onCancel,
}: {
  source: string;
  onApply: (image: string) => void;
  onCancel: () => void;
}) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [horizontal, setHorizontal] = useState(50);
  const [vertical, setVertical] = useState(50);
  const [error, setError] = useState("");
  const { width, height } = dimensions;
  const side = Math.min(width, height) / zoom;
  const x = ((width - side) * horizontal) / 100;
  const y = ((height - side) * vertical) / 100;

  // Apply the same rectangle shown in the preview to the original image.
  function applyCrop() {
    const image = imageRef.current;
    if (!image || !side) return;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = Math.min(
        512,
        Math.max(1, Math.round(side)),
      );
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      context.drawImage(
        image,
        x,
        y,
        side,
        side,
        0,
        0,
        canvas.width,
        canvas.height,
      );
      onApply(canvas.toDataURL("image/png"));
    } catch {
      setError("برش تصویر ممکن نشد. دوباره تلاش کنید.");
    }
  }

  return (
    <div className="grid gap-3 rounded-lg border p-3">
      <p className="text-sm font-medium">برش تصویر</p>
      <div className="relative mx-auto aspect-square w-full max-w-48 overflow-hidden rounded-lg bg-muted">
        {/* The source is a locally selected image, never a remote URL. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imageRef}
          src={source}
          alt="پیش‌نمایش برش تصویر"
          className="absolute max-w-none"
          style={
            side
              ? {
                  width: `${(width / side) * 100}%`,
                  height: `${(height / side) * 100}%`,
                  left: `${(-x / side) * 100}%`,
                  top: `${(-y / side) * 100}%`,
                }
              : { visibility: "hidden" }
          }
          onLoad={(event) =>
            setDimensions({
              width: event.currentTarget.naturalWidth,
              height: event.currentTarget.naturalHeight,
            })
          }
          onError={() => setError("تصویر قابل نمایش نیست.")}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="crop-zoom">بزرگ‌نمایی</Label>
        <Input
          id="crop-zoom"
          type="range"
          min="1"
          max="3"
          step="0.1"
          value={zoom}
          onChange={(event) => setZoom(Number(event.target.value))}
          dir="ltr"
        />
        <Label htmlFor="crop-horizontal">موقعیت افقی</Label>
        <Input
          id="crop-horizontal"
          type="range"
          min="0"
          max="100"
          value={horizontal}
          onChange={(event) => setHorizontal(Number(event.target.value))}
          dir="ltr"
        />
        <Label htmlFor="crop-vertical">موقعیت عمودی</Label>
        <Input
          id="crop-vertical"
          type="range"
          min="0"
          max="100"
          value={vertical}
          onChange={(event) => setVertical(Number(event.target.value))}
          dir="ltr"
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={applyCrop} disabled={!side}>
          اعمال برش
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          انصراف از برش
        </Button>
      </div>
    </div>
  );
}
