"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Send, MessageCircle, X, Loader2 } from "lucide-react";

interface Message {
  id: string;
  property_id: string | null;
  sender_id: string;
  receiver_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

interface Props {
  userId: string;
  otherId: string;
  otherName: string;
  propertyId?: string | null;
  open: boolean;
  onClose: () => void;
}

export default function ChatBox({
  userId,
  otherId,
  otherName,
  propertyId,
  open,
  onClose,
}: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    async function load() {
      setLoading(true);
      let query = supabase
        .from("messages")
        .select("*")
        .or(
          `and(sender_id.eq.${userId},receiver_id.eq.${otherId}),and(sender_id.eq.${otherId},receiver_id.eq.${userId})`
        )
        .order("created_at", { ascending: true });

      if (propertyId) query = query.eq("property_id", propertyId);

      const { data } = await query;
      if (data) setMessages(data as Message[]);
      setLoading(false);

      // علامت‌گذاری پیام‌های دریافتی به عنوان خوانده‌شده
      await supabase
        .from("messages")
        .update({ is_read: true })
        .eq("receiver_id", userId)
        .eq("sender_id", otherId)
        .eq("is_read", false);
    }

    load();

    // Realtime: گوش دادن به پیام‌های جدید
    const channel = supabase
      .channel(`chat-${userId}-${otherId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          const msg = payload.new as Message;
          if (
            (msg.sender_id === userId && msg.receiver_id === otherId) ||
            (msg.sender_id === otherId && msg.receiver_id === userId)
          ) {
            setMessages((prev) => [...prev, msg]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [open, userId, otherId, propertyId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || sending) return;

    setSending(true);
    const { error } = await supabase.from("messages").insert({
      property_id: propertyId ?? null,
      sender_id: userId,
      receiver_id: otherId,
      content: text.trim(),
    });

    if (!error) setText("");
    setSending(false);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-[2000] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md h-[80vh] sm:h-[600px] rounded-t-2xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* هدر چت */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-white/20 p-2 rounded-full">
              <MessageCircle size={18} />
            </div>
            <div>
              <p className="font-bold text-sm">{otherName}</p>
              <p className="text-[10px] text-blue-100">چت آنلاین</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-white/20 rounded-lg">
            <X size={20} />
          </button>
        </div>

        {/* پیام‌ها */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-50 space-y-2">
          {loading ? (
            <div className="text-center py-8 text-slate-400 text-sm flex items-center justify-center gap-2">
              <Loader2 className="animate-spin" size={16} />
              در حال بارگذاری...
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              هنوز پیامی رد و بدل نشده. اولین پیام را بفرست!
            </div>
          ) : (
            messages.map((m) => {
              const isMine = m.sender_id === userId;
              return (
                <div
                  key={m.id}
                  className={`flex ${isMine ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm ${
                      isMine
                        ? "bg-blue-600 text-white rounded-br-sm"
                        : "bg-white text-slate-700 border border-slate-200 rounded-bl-sm"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{m.content}</p>
                    <p
                      className={`text-[10px] mt-1 ${
                        isMine ? "text-blue-100" : "text-slate-400"
                      }`}
                    >
                      {new Date(m.created_at).toLocaleTimeString("fa-IR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* ارسال پیام */}
        <form
          onSubmit={handleSend}
          className="border-t border-slate-200 p-3 flex items-center gap-2 bg-white"
        >
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="پیام خود را بنویسید..."
            className="flex-1 px-3 py-2.5 rounded-xl bg-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          <button
            type="submit"
            disabled={!text.trim() || sending}
            className="bg-blue-600 text-white p-2.5 rounded-xl hover:bg-blue-700 disabled:opacity-40 transition"
          >
            {sending ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Send size={18} />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
