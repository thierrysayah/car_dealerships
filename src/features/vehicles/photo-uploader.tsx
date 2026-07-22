"use client";

import { useRef, useState } from "react";
import { Star, Trash2, ArrowLeft, ArrowRight, RefreshCw, ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  deleteImageAction,
  setPrimaryImageAction,
  reorderImagesAction,
} from "./actions";
import { DEFAULT_IMAGE_LIMIT, type VehicleImageRecord } from "./image-types";

/*
  Multi-image uploader for the listing wizard (spec §12, §19). Uploads each file
  to /api/uploads with real progress, supports retry, set-primary, delete, and
  reordering. The first image is primary by default.
*/

interface Pending {
  tempId: string;
  name: string;
  progress: number;
  status: "uploading" | "error";
  file: File;
}

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif";

export function PhotoUploader({
  vehicleId,
  initialImages,
}: {
  vehicleId: string;
  initialImages: VehicleImageRecord[];
}) {
  const [images, setImages] = useState<VehicleImageRecord[]>(
    [...initialImages].sort((a, b) => a.displayOrder - b.displayOrder),
  );
  const [pending, setPending] = useState<Pending[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const total = images.length + pending.filter((p) => p.status === "uploading").length;
  const remaining = DEFAULT_IMAGE_LIMIT - total;

  function uploadOne(file: File) {
    const tempId = crypto.randomUUID();
    setPending((p) => [...p, { tempId, name: file.name, progress: 0, status: "uploading", file }]);

    const form = new FormData();
    form.append("vehicleId", vehicleId);
    form.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/uploads");
    xhr.upload.onprogress = (e) => {
      if (!e.lengthComputable) return;
      const progress = Math.round((e.loaded / e.total) * 100);
      setPending((p) => p.map((x) => (x.tempId === tempId ? { ...x, progress } : x)));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const { image } = JSON.parse(xhr.responseText) as { image: VehicleImageRecord };
        setImages((imgs) => [...imgs, image]);
        setPending((p) => p.filter((x) => x.tempId !== tempId));
      } else {
        let msg = "Upload failed.";
        try {
          msg = JSON.parse(xhr.responseText).error ?? msg;
        } catch {}
        setError(msg);
        setPending((p) => p.map((x) => (x.tempId === tempId ? { ...x, status: "error" } : x)));
      }
    };
    xhr.onerror = () => {
      setPending((p) => p.map((x) => (x.tempId === tempId ? { ...x, status: "error" } : x)));
    };
    xhr.send(form);
  }

  function onFiles(files: FileList | null) {
    if (!files) return;
    setError(null);
    const list = Array.from(files).slice(0, Math.max(0, remaining));
    if (files.length > list.length) {
      setError(`You can upload up to ${DEFAULT_IMAGE_LIMIT} photos.`);
    }
    list.forEach(uploadOne);
  }

  async function makePrimary(imageId: string) {
    setImages((imgs) => imgs.map((i) => ({ ...i, isPrimary: i.id === imageId })));
    const r = await setPrimaryImageAction(vehicleId, imageId);
    if (!r.ok) setError(r.error ?? "Could not set primary photo.");
  }

  async function remove(imageId: string) {
    const prev = images;
    setImages((imgs) => imgs.filter((i) => i.id !== imageId));
    const r = await deleteImageAction(vehicleId, imageId);
    if (!r.ok) {
      setImages(prev);
      setError(r.error ?? "Could not delete photo.");
    }
  }

  async function move(index: number, dir: -1 | 1) {
    const next = index + dir;
    if (next < 0 || next >= images.length) return;
    const reordered = [...images];
    [reordered[index], reordered[next]] = [reordered[next], reordered[index]];
    setImages(reordered);
    const r = await reorderImagesAction(vehicleId, reordered.map((i) => i.id));
    if (!r.ok) setError(r.error ?? "Could not reorder.");
  }

  return (
    <div>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          onFiles(e.dataTransfer.files);
        }}
        className="rounded-card border border-dashed border-line-medium bg-paper p-6 text-center"
      >
        <ImagePlus className="mx-auto h-8 w-8 text-steel" aria-hidden />
        <p className="mt-2 text-sm text-ink">
          Drag photos here, or{" "}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="font-semibold text-petrol hover:underline"
          >
            browse
          </button>
        </p>
        <p className="mt-1 font-data text-xs text-steel">
          JPG, PNG, WebP or AVIF · up to {DEFAULT_IMAGE_LIMIT} photos ·{" "}
          {Math.max(0, remaining)} left
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          multiple
          className="hidden"
          onChange={(e) => {
            onFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {error && (
        <p className="mt-3 rounded-tag bg-danger-tint px-3 py-2 text-sm text-danger">{error}</p>
      )}

      {(images.length > 0 || pending.length > 0) && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((img, i) => (
            <li
              key={img.id}
              className="group relative overflow-hidden rounded-card border border-line bg-surface"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.thumbnailUrl ?? img.url}
                alt=""
                className="aspect-[4/3] w-full object-cover"
              />
              {img.isPrimary && (
                <span className="absolute left-1.5 top-1.5 rounded-tag bg-petrol px-1.5 py-0.5 font-data text-[10px] font-semibold text-paper">
                  Primary
                </span>
              )}
              <div className="flex items-center justify-between gap-1 p-1.5">
                <div className="flex gap-1">
                  <IconBtn label="Move left" onClick={() => move(i, -1)} disabled={i === 0}>
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </IconBtn>
                  <IconBtn
                    label="Move right"
                    onClick={() => move(i, 1)}
                    disabled={i === images.length - 1}
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </IconBtn>
                </div>
                <div className="flex gap-1">
                  {!img.isPrimary && (
                    <IconBtn label="Set as primary" onClick={() => makePrimary(img.id)}>
                      <Star className="h-3.5 w-3.5" />
                    </IconBtn>
                  )}
                  <IconBtn label="Delete" onClick={() => remove(img.id)} danger>
                    <Trash2 className="h-3.5 w-3.5" />
                  </IconBtn>
                </div>
              </div>
            </li>
          ))}

          {pending.map((p) => (
            <li
              key={p.tempId}
              className="flex aspect-[4/3] flex-col items-center justify-center rounded-card border border-line bg-paper p-3 text-center"
            >
              {p.status === "uploading" ? (
                <>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
                    <div
                      className="h-full bg-petrol transition-all"
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                  <p className="mt-2 truncate font-data text-xs text-steel">{p.progress}%</p>
                </>
              ) : (
                <>
                  <p className="text-xs text-danger">Upload failed</p>
                  <button
                    type="button"
                    onClick={() => {
                      setPending((prev) => prev.filter((x) => x.tempId !== p.tempId));
                      uploadOne(p.file);
                    }}
                    className="mt-2 inline-flex items-center gap-1 font-data text-xs font-semibold text-petrol hover:underline"
                  >
                    <RefreshCw className="h-3 w-3" /> Retry
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  label,
  disabled,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "rounded-tag border border-line bg-surface p-1.5 text-ink-soft transition-colors hover:border-petrol disabled:opacity-30",
        danger && "hover:border-danger hover:text-danger",
      )}
    >
      {children}
    </button>
  );
}
