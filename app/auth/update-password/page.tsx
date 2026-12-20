"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function UpdatePasswordPage() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const updatePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const { error: updateError } = await createClient().auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage("Password updated. You can now sign in.");
      setPassword("");
    }
    setLoading(false);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#070910] p-6 text-slate-100">
      <form onSubmit={updatePassword} className="w-full max-w-md rounded-lg border border-purple-500/40 bg-[#0E1017] p-6 shadow-2xl">
        <h1 className="text-xl font-light tracking-wide">Set a new password</h1>
        <p className="mt-2 text-xs text-slate-400">Use the link from your password-reset email to finish signing in.</p>
        {error && <p className="mt-4 rounded border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-300">{error}</p>}
        {message && <p className="mt-4 rounded border border-emerald-500/40 bg-emerald-950/30 p-3 text-xs text-emerald-300">{message}</p>}
        <label className="mt-6 block text-xs text-slate-300">New password</label>
        <Input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={6}
          required
          placeholder="At least 6 characters"
          className="mt-1 border-slate-800 bg-[#12151F] text-slate-100 text-xs focus:border-purple-500"
        />
        <Button type="submit" disabled={loading} className="mt-4 w-full bg-purple-600 text-xs text-white hover:bg-purple-500">
          {loading ? "Updating..." : "Update password"}
        </Button>
      </form>
    </main>
  );
}
