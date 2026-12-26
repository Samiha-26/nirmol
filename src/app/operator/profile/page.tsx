"use client";

import React, { useEffect, useState } from "react";
import { User, Mail, Phone, Save } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import { updateUser } from "@/lib/auth-client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { DashboardSkeleton } from "@/components/ui/Skeleton";

interface ProfileData {
  id: string;
  name: string;
  email: string;
  phone: string;
  image: string;
  role: string;
}

export default function OperatorProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<{ profile: ProfileData }>("/api/profile")
      .then((res) => {
        if (!active || !res.profile) return;
        setProfile(res.profile);
        setName(res.profile.name || "");
        setPhone(res.profile.phone || "");
        setImage(res.profile.image || "");
      })
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : "Failed to load operator profile");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Full name must be at least 2 characters");
      return;
    }

    setSaving(true);
    try {
      const res = await apiRequest<{ profile: ProfileData }>("/api/profile", {
        method: "PATCH",
        body: {
          name: name.trim(),
          phone: phone.trim(),
          image: image.trim(),
        },
      });
      setProfile(res.profile);
      await updateUser({
        name: name.trim(),
        image: image.trim() || undefined,
      }).catch(() => {});
      toast.success("Operator profile updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DashboardSkeleton cards={2} />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
          Field Operator Settings
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#161b18] sm:text-3xl">
          Operator Profile
        </h1>
        <p className="mt-1 text-sm text-[#5a655e]">
          Update your display name, contact phone, and operator profile photo.
        </p>
      </div>

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="flex flex-col gap-4 border-b border-[#edf0ec] pb-6 sm:flex-row sm:items-center">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={name || "Operator"}
                className="h-20 w-20 rounded-2xl border border-[#e3e7e2] object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#e6f2ec] text-2xl font-bold text-[#063b27]">
                {(name || "OP").slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="flex-1">
              <p className="text-sm font-bold text-[#161b18]">Operator Photo</p>
              <p className="mb-2 text-xs text-[#5a655e]">
                Shown to dispatch and customers assigned to your pickups.
              </p>
              <ImageUpload
                folder="profiles"
                compact
                label="Upload operator photo"
                value={image}
                onChange={setImage}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                <User className="h-3.5 w-3.5" />
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2.5 text-sm text-[#161b18] focus:border-[#063b27] focus:outline-none"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                <Mail className="h-3.5 w-3.5" />
                Email Address (Read-only)
              </label>
              <input
                type="email"
                value={profile?.email || ""}
                disabled
                className="mt-1.5 w-full rounded-xl border border-[#e3e7e2] bg-[#f4f6f2] px-3.5 py-2.5 text-sm text-[#5a655e] cursor-not-allowed"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                <Phone className="h-3.5 w-3.5" />
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2.5 text-sm text-[#161b18] focus:border-[#063b27] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Role
              </label>
              <input
                type="text"
                value="OPERATOR"
                disabled
                className="mt-1.5 w-full rounded-xl border border-[#e3e7e2] bg-[#f4f6f2] px-3.5 py-2.5 font-mono text-xs font-semibold text-[#063b27] cursor-not-allowed"
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-[#edf0ec] pt-5">
            <Button type="submit" loading={saving}>
              <Save className="h-4 w-4" />
              Save Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
