import React, { useState, useEffect } from "react";
import { X, Edit3, Camera, MapPin, Lock } from "lucide-react";
import { Loan, ClientFlag } from "../types";
import { compressImage } from "../utils/imageUtils";
import { PhotoCapture } from "./PhotoCapture";
import { LocationPicker } from "./LocationPicker";

interface ClientEditModalProps {
  isOpen:  boolean;
  onClose: () => void;
  loan:    Loan | null;
  onSave:  (id: string, updates: Partial<Loan>) => void;
  theme:   any;
}

const FLAG_OPTIONS: ClientFlag[] = ["VIP", "Risk", "Blacklisted", "Defaulter", "New", "Regular"];

export const ClientEditModal: React.FC<ClientEditModalProps> = ({ isOpen, onClose, loan, onSave, theme: t }) => {
  const mono = "var(--font-mono)";
  const [form, setForm] = useState<Partial<Loan>>({});
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  useEffect(() => {
    if (isOpen && loan) {
      setForm({
        borrowerName:     loan.borrowerName     || "",
        borrowerPhone:    loan.borrowerPhone    || "",
        borrowerEmail:    loan.borrowerEmail    || "",
        borrowerAddress:  loan.borrowerAddress  || "",
        borrowerIdNumber: loan.borrowerIdNumber || "",
        kraPin:           loan.kraPin           || "",
        occupation:       loan.occupation       || "",
        referralSource:   loan.referralSource   || "",
        clientNotes:      loan.clientNotes      || "",
        clientFlags:      loan.clientFlags      || [],
        borrowerPhoto:    loan.borrowerPhoto    || "",
        borrowerIdPhoto:  loan.borrowerIdPhoto  || "",
        borrowerLocation: loan.borrowerLocation,
        borrowerLocationLocked: loan.borrowerLocationLocked || false,
      });
    }
  }, [isOpen, loan]);


  React.useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!isOpen || !loan) return null;

  const set = (k: keyof Loan, v: any) => setForm((p) => ({ ...p, [k]: v }));

  const toggleFlag = (f: ClientFlag) => {
    const current = (form.clientFlags || []) as ClientFlag[];
    set("clientFlags", current.includes(f) ? current.filter((x) => x !== f) : [...current, f]);
  };

  const handlePhoto = (key: "borrowerPhoto" | "borrowerIdPhoto", e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImage(file).then((image) => set(key, image)).catch(() => alert("Unable to load image"));
  };

  const handleConfirmLocation = (loc: { lat: number; lng: number }) => {
    set("borrowerLocation", loc);
    set("borrowerLocationLocked", true);
    setShowLocationPicker(false);
  };

  const handleSave = () => {
    if (!form.borrowerName?.trim()) { alert("Name is required"); return; }
    if (!form.borrowerPhone?.trim()) { alert("Phone is required"); return; }
    onSave(loan.id, form);
    onClose();
  };

  const inputStyle = { background: t.bgInput, borderColor: t.border, color: t.text, fontFamily: mono };
  const labelStyle = { fontFamily: mono, color: t.textFaint };

  const FLAG_COLORS: Record<ClientFlag, string> = {
    VIP: "var(--warning-fg)", Risk: "var(--risk-fg)", Blacklisted: "var(--blacklisted-fg)", Defaulter: "var(--danger-fg)", New: "var(--foreground)", Regular: "var(--success-fg)",
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      style={{ background: "rgba(17,18,20,0.45)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="cl-form-modal w-full max-w-lg rounded-3xl border overflow-hidden flex flex-col"
        style={{ background: t.bgModal, borderColor: t.border, maxHeight: "90vh" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b shrink-0" style={{ borderColor: t.border }}>
          <div className="flex items-center gap-3">
            <Edit3 className="w-4 h-4" style={{ color: "var(--foreground)" }} />
            <div>
              <p className="text-xs font-bold tracking-widest" style={{ fontFamily: mono, color: t.text }}>EDIT CLIENT</p>
              <p className="text-[10px]" style={{ color: t.textFaint, fontFamily: mono }}>{loan.borrowerName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl" style={{ background: t.bgBtn }}>
            <X className="w-4 h-4" style={{ color: t.textMuted }} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 space-y-4">

          {/* Photos */}
          <div className="grid grid-cols-2 gap-3">
            {(["borrowerPhoto", "borrowerIdPhoto"] as const).map((key) => (
              <div key={key}>
                <label className="block text-[9px] font-bold uppercase tracking-widest mb-2" style={labelStyle}>
                  {key === "borrowerPhoto" ? "PROFILE PHOTO" : "ID PHOTO"}
                </label>
                <PhotoCapture
                  value={(form[key] as string) || ""}
                  onChange={(img) => set(key, img)}
                  label={key === "borrowerPhoto" ? "Profile Photo" : "ID Photo"}
                  theme={t}
                  facingMode={key === "borrowerPhoto" ? "user" : "environment"}
                  documentMode={key === "borrowerIdPhoto"}
                  height={80}
                />
                {form[key] && <button type="button" onClick={() => set(key, "")} className="mt-1 text-[9px] text-red-400">REMOVE PHOTO</button>}
              </div>
            ))}
          </div>

          {/* Location */}
          <div>
            <label className="block text-[9px] font-bold uppercase tracking-widest mb-2" style={labelStyle}>CLIENT LOCATION</label>
            <button
              type="button"
              onClick={() => setShowLocationPicker(true)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs border"
              style={inputStyle}>
              <span className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5" style={{ color: t.textFaint }} />
                {form.borrowerLocation
                  ? `Lat ${form.borrowerLocation.lat.toFixed(5)}, Lng ${form.borrowerLocation.lng.toFixed(5)}`
                  : "Not pinned yet"}
              </span>
              {form.borrowerLocationLocked && <Lock className="w-3.5 h-3.5" style={{ color: t.textFaint }} />}
            </button>
            {form.borrowerLocationLocked && (
              <p className="text-[9px] mt-1" style={{ color: t.textFaint, fontFamily: mono }}>
                Locked — cannot be changed once pinned.
              </p>
            )}
          </div>

          {/* Text fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: "FULL NAME *",      key: "borrowerName",     type: "text"  },
              { label: "PHONE *",          key: "borrowerPhone",    type: "tel"   },
              { label: "EMAIL",            key: "borrowerEmail",    type: "email" },
              { label: "ADDRESS",          key: "borrowerAddress",  type: "text"  },
              { label: "ID NUMBER",        key: "borrowerIdNumber", type: "text"  },
              { label: "KRA PIN",          key: "kraPin",           type: "text"  },
              { label: "OCCUPATION",       key: "occupation",       type: "text"  },
              { label: "REFERRAL SOURCE",  key: "referralSource",   type: "text"  },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-[9px] font-bold uppercase tracking-widest mb-1" style={labelStyle}>{f.label}</label>
                <input type={f.type} value={(form as any)[f.key] || ""}
                  onChange={(e) => set(f.key as keyof Loan, e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-xs border focus:outline-none"
                  style={inputStyle} />
              </div>
            ))}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-[9px] font-bold uppercase tracking-widest mb-1" style={labelStyle}>NOTES</label>
            <textarea rows={3} value={(form.clientNotes as string) || ""}
              onChange={(e) => set("clientNotes", e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs border focus:outline-none resize-none"
              style={inputStyle} />
          </div>

          {/* Flags */}
          <div>
            <label className="block text-[9px] font-bold uppercase tracking-widest mb-2" style={labelStyle}>CLIENT FLAGS</label>
            <div className="flex flex-wrap gap-2">
              {FLAG_OPTIONS.map((f) => {
                const active = (form.clientFlags || []).includes(f);
                return (
                  <button key={f} onClick={() => toggleFlag(f)}
                    className="px-3 py-1.5 rounded-full border text-[10px] font-bold transition-all"
                    style={{
                      fontFamily: mono,
                      background:  active ? `${FLAG_COLORS[f]}22` : t.bgBtn,
                      borderColor: active ? FLAG_COLORS[f]        : t.border,
                      color:       active ? FLAG_COLORS[f]        : t.textFaint,
                    }}>
                    {f}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-2 justify-end px-6 py-4 border-t shrink-0" style={{ borderColor: t.border }}>
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-bold"
            style={{ fontFamily: mono, background: t.bgBtn, color: t.textMuted, border: `1px solid ${t.border}` }}>
            CANCEL
          </button>
          <button onClick={handleSave} className="px-5 py-2 rounded-xl text-xs font-bold"
            style={{ fontFamily: mono, background: "var(--primary)", color: "var(--primary-foreground)" }}>
            SAVE CHANGES
          </button>
        </div>
      </div>

      <LocationPicker
        isOpen={showLocationPicker}
        onClose={() => setShowLocationPicker(false)}
        value={form.borrowerLocation}
        locked={form.borrowerLocationLocked}
        onConfirm={handleConfirmLocation}
        theme={t}
      />
    </div>
  );
};