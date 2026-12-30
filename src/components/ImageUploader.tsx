"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Upload, X, Loader2 } from "lucide-react";

interface Props {
  userId: string;
  images: string[];
  onChange: (images: string[]) => void;
}

export default function ImageUploader({ userId, images, onChange }: Props) {
  const [uploading, setUploading] = useState(false);

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    const newUrls: string[] = [];

    for (const file of files) {
      if (file.size > 2 * 1024 * 1024) {
        alert(`حجم فایل ${file.name} بیشتر از ۲ مگابایت است`);
        continue;
      }

      const fileExt = file.name.split(".").pop();
      const fileName = `${userId}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${fileExt}`;

      const { error } = await supabase.storage
        .from("property-images")
        .upload(fileName, file);

      if (error) {
        alert(`خطا در آپلود: ${error.message}`);
        continue;
      }

      const { data } = supabase.storage
        .from("property-images")
        .getPublicUrl(fileName);

      newUrls.push(data.publicUrl);
    }

    onChange([...images, ...newUrls]);
    setUploading(false);
    e.target.value = "";
  }

  function removeImage(url: string) {
    onChange(images.filter((i) => i !== url));
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 mb-3">
        {images.map((url) => (
          <div
            key={url}
            className="relative aspect-square rounded-lg overflow-hidden border border-slate-200"
          >
            <img src={url} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => removeImage(url)}
              className="absolute top-1 left-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
            >
              <X size={14} />
            </button>
          </div>
        ))}

        {images.length < 10 && (
          <label className="aspect-square rounded-lg border-2 border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition">
            {uploading ? (
              <Loader2 className="animate-spin text-blue-600" size={24} />
            ) : (
              <>
                <Upload className="text-slate-400" size={24} />
                <span className="text-xs text-slate-500 mt-1">افزودن عکس</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFiles}
              disabled={uploading}
              className="hidden"
            />
          </label>
        )}
      </div>
      <p className="text-xs text-slate-500">
        حداکثر ۱۰ عکس، هر عکس تا ۲ مگابایت
      </p>
    </div>
  );
}
