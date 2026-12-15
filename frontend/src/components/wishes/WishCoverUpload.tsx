"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { getAccessToken } from "@/lib/auth";

function authHeader() {
  return { Authorization: `Bearer ${getAccessToken()}` };
}

export default function WishCoverUpload({ wishId }: { wishId: string }) {
  const { locale } = useParams<{ locale: string }>();
  const hindi = locale === "hi";
  const [image, setImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/wishes/${wishId}/`, { headers: authHeader() })
      .then((res) => setImage(res.data.cover_image))
      .catch(() => {});
  }, [wishId]);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("cover_image", file);
      const res = await api.patch(`/wishes/${wishId}/`, formData, {
        headers: { ...authHeader(), "Content-Type": "multipart/form-data" },
      });
      setImage(res.data.cover_image);
    } catch {
      setError(hindi ? "छवि अपलोड नहीं हो सकी।" : "Could not upload the image.");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  return (
    <div className="mb-4 rounded-2xl border border-nebula-line p-4">
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="mb-3 h-48 w-full rounded-xl object-cover" />
      )}
      <label className="cursor-pointer text-sm font-semibold text-nebula-magenta">
        {uploading
          ? hindi ? "अपलोड हो रहा है..." : "Uploading..."
          : image
            ? hindi ? "छवि बदलें" : "Change image"
            : hindi ? "+ छवि जोड़ें" : "+ Add image"}
        <input type="file" accept="image/*" className="hidden" onChange={handleChange} disabled={uploading} />
      </label>
      {error && <p className="mt-2 text-xs text-nebula-ink">{error}</p>}
    </div>
  );
}