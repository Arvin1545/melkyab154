"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getCurrentUser } from "@/lib/auth";
import ChatBox from "@/components/ChatBox";
import { MessageCircle, Loader2, User } from "lucide-react";

interface Conversation {
  other_id: string;
  other_name: string;
  last_message: string;
  last_time: string;
  unread: number;
}

export default function ChatList() {
  const [userId, setUserId] = useState<string | null>(null);
  const [convs, setConvs] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<Conversation | null>(null);

  useEffect(() => {
    async function init() {
      const user = await getCurrentUser();
      if (!user) {
        setLoading(false);
        return;
      }
      setUserId(user.id);

      const { data } = await supabase
        .from("messages")
        .select("*")
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order("created_at", { ascending: false });

      if (!data) {
        setLoading(false);
        return;
      }

      // گروه‌بندی بر اساس طرف مقابل
      const map = new Map<string, Conversation>();
      for (const m of data as any[]) {
        const otherId = m.sender_id === user.id ? m.receiver_id : m.sender_id;
        const existing = map.get(otherId);
        if (!existing) {
          // گرفتن نام طرف مقابل
          const { data: profile } = await supabase
            .from("profiles")
            .select("full_name")
            .eq("id", otherId)
            .single();

          map.set(otherId, {
            other_id: otherId,
            other_name: profile?.full_name || "کاربر",
            last_message: m.content,
            last_time: m.created_at,
            unread: 0,
          });
        }
        if (m.receiver_id === user.id && !m.is_read) {
          const c = map.get(otherId);
          if (c) c.unread++;
        }
      }

      setConvs(Array.from(map.values()));
      setLoading(false);
    }
    init();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 text-slate-400 gap-2">
        <Loader2 className="animate-spin" size={18} />
        در حال بارگذاری...
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="text-center py-12 text-slate-500 text-sm">
        برای مشاهده پیام‌ها وارد شوید.
      </div>
    );
  }

  return (
    <div>
      {convs.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-sm">
          <MessageCircle size={40} className="mx-auto mb-3 opacity-30" />
          هنوز گفتگویی ندارید.
        </div>
      ) : (
        <div className="space-y-2">
          {convs.map((c) => (
            <button
              key={c.other_id}
              onClick={() => setActive(c)}
              className="w-full bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3 hover:border-blue-300 transition text-right"
            >
              <div className="bg-blue-50 p-2.5 rounded-full">
                <User className="text-blue-600" size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-800 text-sm">
                  {c.other_name}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {c.last_message}
                </p>
              </div>
              {c.unread > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {c.unread}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {active && userId && (
        <ChatBox
          userId={userId}
          otherId={active.other_id}
          otherName={active.other_name}
          open={true}
          onClose={() => setActive(null)}
        />
      )}
    </div>
  );
}
