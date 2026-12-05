// app/(admin)/admin/login/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@yamaha-bandung.id");
  const [password, setPassword] = useState("Yamaha2026!");
  const [totpCode, setTotpCode] = useState("000000");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, totpCode }),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error || "Login gagal");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-950 px-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md rounded-2xl border border-navy-800 bg-navy-900 p-8 text-white space-y-5"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold">Portal Staf Dealer Yamaha</h1>
            <p className="text-xs text-gray-400">Terproteksi 2FA TOTP & RBAC</p>
          </div>
        </div>

        <div>
          <label className="block text-xs text-gray-300 mb-1">Email Staf</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11 w-full rounded-lg border border-navy-800 bg-navy-950 px-3 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-300 mb-1">Kata Sandi</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-11 w-full rounded-lg border border-navy-800 bg-navy-950 px-3 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-300 mb-1">
            Kode Autentikator 2FA (6 Digit)
          </label>
          <input
            type="text"
            maxLength={6}
            required
            value={totpCode}
            onChange={(e) => setTotpCode(e.target.value)}
            placeholder="000000"
            className="h-11 w-full rounded-lg border border-navy-800 bg-navy-950 px-3 text-sm tracking-widest font-mono text-cyan-400"
          />
          <span className="mt-1 block text-[11px] text-gray-400">
            Mode dev: gunakan 000000 atau kode dari Google Authenticator.
          </span>
        </div>

        {error && <p className="text-xs font-semibold text-danger">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="h-11 w-full rounded-xl bg-blue-600 text-sm font-bold text-white hover:bg-blue-700"
        >
          {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
        </button>
      </form>
    </div>
  );
}