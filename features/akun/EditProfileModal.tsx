"use client";

import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { AVATAR_OPTIONS } from "@/lib/badgeConfig";
import { validateUsername } from "@/lib/gameRules";
import { Button, Modal, PlayerAvatar } from "@/components/ui/GamePrimitives";
import type { UserProfile } from "@/types/game";

interface EditProfileModalProps {
  open: boolean;
  user: UserProfile;
  onClose: () => void;
  onSave: (payload: { nama: string; avatar: string }) => Promise<void>;
}

export function EditProfileModal({
  open,
  user,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const [nama, setNama] = useState(user.nama);
  const [avatar, setAvatar] = useState(user.avatar);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationError = validateUsername(nama);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSaving(true);
    try {
      await onSave({ nama: nama.trim(), avatar });
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setError(
        msg === "USERNAME_TAKEN"
          ? "Nama pengguna sudah dipakai pemain lain."
          : msg || "Gagal menyimpan perubahan profil."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit Profil Penjelajah"
      subtitle="Perbarui nama tampilan dan avatar Nusantara"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="flex flex-col items-center">
          <PlayerAvatar src={avatar} name={nama || user.nama} size="xl" />
          <p className="mt-2 text-xs text-[#9f8f75]">Pratinjau Avatar</p>
        </div>

        <div>
          <p className="mb-2.5 text-xs font-semibold text-[#d6c9b0]">
            Pilih Avatar Karakter
          </p>
          <div className="grid grid-cols-2 gap-3">
            {AVATAR_OPTIONS.map((option) => {
              const selected = avatar === option.src;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setAvatar(option.src)}
                  aria-pressed={selected}
                  className={`relative flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                    selected
                      ? "border-[#d4a843] bg-[#261f15]"
                      : "border-[#d4a843]/15 bg-[#13100d] hover:border-[#d4a843]/40"
                  }`}
                >
                  <img
                    src={option.src}
                    alt={option.label}
                    className="h-12 w-12 rounded-lg bg-[#231d17] object-cover object-top"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#f6efe2]">
                      {option.label}
                    </p>
                    <p className="text-xs text-[#9f8f75]">
                      {selected ? "Terpilih" : "Pilih"}
                    </p>
                  </div>
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-[#d4a843] text-[#14100c]"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="edit-profile-name"
            className="mb-1.5 block text-xs font-semibold text-[#d6c9b0]"
          >
            Nama Penjelajah
          </label>
          <input
            id="edit-profile-name"
            type="text"
            value={nama}
            onChange={(e) => {
              setNama(e.target.value);
              if (error) setError(null);
            }}
            maxLength={50}
            placeholder="Masukkan nama..."
            className="min-h-11 w-full rounded-xl border border-[#d4a843]/30 bg-[#120f0c] px-4 py-2.5 text-sm text-[#f6efe2] placeholder-[#7d6f5a] outline-none transition-colors focus:border-[#d4a843]"
          />
          <div className="mt-1.5 flex items-center justify-between text-xs">
            <span className={error ? "text-[#f29a8f]" : "text-[#9f8f75]"}>
              {error || "Minimal 3 karakter"}
            </span>
            <span className="font-mono text-[#9f8f75] tabular-nums">
              {nama.length}/50
            </span>
          </div>
        </div>

        <div className="flex gap-3 border-t border-[#d4a843]/15 pt-4">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="flex-1"
          >
            Batal
          </Button>
          <Button type="submit" loading={saving} className="flex-1">
            Simpan Perubahan
          </Button>
        </div>
      </form>
    </Modal>
  );
}
