"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getCurrentUser } from "@/lib/auth";
import { LogIn, LogOut, User } from "lucide-react";

export default function UserMenu() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function check() {
      const user = await getCurrentUser();
      setUserId(user?.id ?? null);
      setLoading(false);
    }
    check();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUserId(session?.user?.id ?? null);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    setUserId(null);
    router.push("/");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="w-16 h-9 bg-slate-100 rounded-xl animate-pulse"></div>
    );
  }

  if (!userId) {
    return (
      <Link
        href="/login/"
        className="px-3 py-2 text-slate-500 text-sm font-medium hover:text-blue-600 hover:bg-blue-50 rounded-xl transition flex items-center gap-1.5"
      >
        <LogIn size={16} />
        ورود
      </Link>
    );
  }

  return (
    <button
      onClick={handleLogout}
      className="px-3 py-2 text-slate-500 text-sm font-medium hover:text-red-600 hover:bg-red-50 rounded-xl transition flex items-center gap-1.5"
    >
      <LogOut size={16} />
      خروج
    </button>
  );
}
