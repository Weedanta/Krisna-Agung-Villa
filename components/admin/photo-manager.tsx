"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { DndContext, closestCenter, PointerSensor, KeyboardSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon, ImagePlusIcon, Loader2Icon, StarIcon, Trash2Icon } from "lucide-react";
import { deleteImage, registerImages, updateImages } from "@/app/admin/actions";
import { browserClient } from "@/lib/supabase/browser";
import { PROPERTY_IMAGES_BUCKET } from "@/lib/supabase/env";
import { ACCEPTED_TYPES, MAX_PHOTOS, MAX_UPLOAD_BYTES, resizeImage } from "@/lib/image-resize";
import type { PropertyImage } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel } from "./ui";
import { cn } from "@/lib/utils";

/** Bulk upload, drag-and-drop ordering, cover choice and alt text (PRD P0-6). */
export function PhotoManager({ propertyId, initial, demo }: { propertyId: string; initial: PropertyImage[]; demo: boolean }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  function onDragEnd(e: DragEndEvent) {
    if (!e.over || e.active.id === e.over.id) return;
    setImages((list) => {
      const from = list.findIndex((i) => i.id === e.active.id);
      const to = list.findIndex((i) => i.id === e.over!.id);
      return arrayMove(list, from, to);
    });
    setDirty(true);
  }

  async function upload(files: FileList | null) {
    if (!files || files.length === 0) return;
    if (demo) return toast.error("Demo mode — connect Supabase to upload photos.");
    const list = Array.from(files);
    const rejected = list.filter((f) => !ACCEPTED_TYPES.includes(f.type) || f.size > MAX_UPLOAD_BYTES);
    const ok = list.filter((f) => !rejected.includes(f)).slice(0, Math.max(0, MAX_PHOTOS - images.length));
    if (rejected.length) toast.error(`${rejected.length} file(s) skipped — use JPG, PNG or WebP up to 8 MB.`);
    if (ok.length === 0) return;

    const supabase = browserClient();
    const registered: { path: string; alt: string; width: number; height: number }[] = [];
    for (const [n, file] of ok.entries()) {
      setUploading(`Uploading ${n + 1} of ${ok.length}…`);
      try {
        const { blob, width, height } = await resizeImage(file);
        const path = `${propertyId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
        const { error } = await supabase.storage.from(PROPERTY_IMAGES_BUCKET).upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
        if (error) throw error;
        registered.push({ path, alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "), width, height });
      } catch (err) {
        toast.error(`${file.name}: ${(err as Error).message}`);
      }
    }
    setUploading(null);
    if (registered.length === 0) return;
    const result = await registerImages(propertyId, registered);
    if (result.ok) {
      toast.success(`${registered.length} photo(s) added`);
      router.refresh();
    } else toast.error(result.message);
    if (fileRef.current) fileRef.current.value = "";
  }

  function saveOrder() {
    startTransition(async () => {
      const result = await updateImages(
        propertyId,
        images.map((img, i) => ({ id: img.id, alt: img.alt, sortOrder: i, isCover: img.isCover })),
      );
      if (result.ok) {
        setDirty(false);
        toast.success(result.message ?? "Saved");
        router.refresh();
      } else toast.error(result.message);
    });
  }

  function remove(id: string) {
    if (!window.confirm("Remove this photo from the listing?")) return;
    startTransition(async () => {
      const result = await deleteImage(propertyId, id);
      if (result.ok) {
        setImages((list) => list.filter((i) => i.id !== id));
        router.refresh();
      } else toast.error(result.message);
    });
  }

  return (
    <Panel
      title={`Photos (${images.length}/${MAX_PHOTOS})`}
      description="Drag to reorder. The cover appears on cards and when the link is shared. At least 8 photos recommended."
    >
      <div className="flex flex-wrap items-center gap-3">
        <input ref={fileRef} type="file" accept={ACCEPTED_TYPES.join(",")} multiple hidden onChange={(e) => upload(e.target.files)} />
        <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={Boolean(uploading) || images.length >= MAX_PHOTOS}>
          {uploading ? <Loader2Icon className="animate-spin" /> : <ImagePlusIcon />} {uploading ?? "Upload photos"}
        </Button>
        {dirty && (
          <Button type="button" onClick={saveOrder} disabled={pending}>
            {pending && <Loader2Icon className="animate-spin" />} Save order & details
          </Button>
        )}
        <p className="text-xs text-muted-foreground">Photos are resized to 2400px before upload.</p>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={images.map((i) => i.id)} strategy={rectSortingStrategy}>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {images.map((img) => (
              <SortablePhoto
                key={img.id}
                image={img}
                onCover={() => {
                  setImages((list) => list.map((i) => ({ ...i, isCover: i.id === img.id })));
                  setDirty(true);
                }}
                onAlt={(alt) => {
                  setImages((list) => list.map((i) => (i.id === img.id ? { ...i, alt } : i)));
                  setDirty(true);
                }}
                onRemove={() => remove(img.id)}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </Panel>
  );
}

function SortablePhoto({
  image,
  onCover,
  onAlt,
  onRemove,
}: {
  image: PropertyImage;
  onCover: () => void;
  onAlt: (alt: string) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: image.id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("overflow-hidden rounded-lg border bg-background", image.isCover ? "border-primary" : "border-border", isDragging && "z-10 shadow-soft")}
    >
      <div className="relative aspect-[4/3]">
        <Image src={image.url} alt={image.alt} fill sizes="240px" className="object-cover" />
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder"
          className="absolute top-2 left-2 grid size-8 cursor-grab place-items-center rounded-md bg-background/85 backdrop-blur"
        >
          <GripVerticalIcon className="size-4" />
        </button>
        {image.isCover && <span className="absolute top-2 right-2 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">Cover</span>}
      </div>
      <div className="grid gap-2 p-2">
        <Input aria-label="Alt text" value={image.alt} onChange={(e) => onAlt(e.target.value)} placeholder="Describe the photo" className="h-8 text-xs" />
        <div className="flex justify-between">
          <Button type="button" variant="ghost" size="xs" onClick={onCover} disabled={image.isCover}>
            <StarIcon /> Cover
          </Button>
          <Button type="button" variant="ghost" size="icon-xs" aria-label="Remove photo" onClick={onRemove}>
            <Trash2Icon />
          </Button>
        </div>
      </div>
    </li>
  );
}
