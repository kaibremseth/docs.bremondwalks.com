import { useRef, useState } from "react";
import { UploadCloud, X, ImageIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type Props = {
  bucket: string;
  value?: string | null;
  onChange: (url: string | null) => void;
  aspect?: "video" | "card";
  label?: string;
};

export function ImageUpload({
  bucket,
  value,
  onChange,
  aspect = "card",
  label = "Last opp bilde",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  async function handleFile(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Filen må være et bilde.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Bildet er for stort (maks 5 MB).");
      return;
    }
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() ?? "jpg";
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage
        .from(bucket)
        .upload(path, file, { cacheControl: "3600", upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      onChange(data.publicUrl);
      toast.success("Bilde lastet opp.");
    } catch (err) {
      toast.error((err as Error).message || "Opplasting feilet.");
    } finally {
      setUploading(false);
    }
  }

  const aspectClass = aspect === "video" ? "aspect-video" : "aspect-[4/3]";

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleFile(file);
      }}
      onClick={() => inputRef.current?.click()}
      className={`relative ${aspectClass} rounded-xl border border-dashed cursor-pointer overflow-hidden transition-colors ${
        dragOver
          ? "border-primary bg-primary/10"
          : "border-border/60 bg-navy/40 hover:border-primary/50"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = "";
        }}
      />
      {value ? (
        <>
          <img
            src={value}
            alt="Forhåndsvisning"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange(null);
            }}
            className="absolute top-2 right-2 h-7 w-7 grid place-items-center rounded-full bg-ink/80 text-cream hover:bg-red-500/80 transition-colors"
            aria-label="Fjern bilde"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <div className="h-12 w-12 rounded-full bg-primary/10 border border-primary/20 grid place-items-center mb-3 text-primary">
            {uploading ? (
              <ImageIcon className="h-5 w-5 animate-pulse" />
            ) : (
              <UploadCloud className="h-5 w-5" />
            )}
          </div>
          <div className="text-sm text-cream">
            {uploading ? "Laster opp…" : label}
          </div>
          <div className="text-[11px] text-muted-foreground mt-1">
            Dra og slipp, eller klikk for å velge
          </div>
        </div>
      )}
    </div>
  );
}
