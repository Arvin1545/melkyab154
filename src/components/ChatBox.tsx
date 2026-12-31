"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Send, MessageCircle, X, Loader2, Pencil, Trash2, Check, Ban } from "lucide-react";

interface Message {
  id: string;
  property_id: string | null;
  sender_id: string;
  receiver_id: string;
  content: string;
  is_read: boolean;
  is_deleted: boolean;
  edited_at: string | null;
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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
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

      const { data, error } = await query;
      if (error) console.error("خطا در دریافت پیام‌ها:", error);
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

    const channel = supabase
      .channel(`chat-${userId}-${otherId}-${Date.now()}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "messages" },
        (payload) => {
          const msg = payload.new as Message;
          if (
            (msg.sender_id === userId && msg.receiver_id === otherId) ||
            (msg.sender_id === otherId && msg.receiver_id === userId)
          ) {
            if (payload.eventType === "INSERT") {
              setMessages((prev) => {
                if (prev.find((m) => m.id === msg.id)) return prev;
                return [...prev, msg];
              });
            } else if (payload.eventType === "UPDATE") {
              setMessages((prev) =>
                prev.map((m) => (m.id === msg.id ? msg : m))
              );
            } else if (payload.eventType === "DELETE") {
              const old = payload.old as Message;
              setMessages((prev) => prev.filter((m) => m.id !== old.id));
            }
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
    const content = text.trim();
    setText("");

    const { error } = await supabase.from("messages").insert({
      property_id: propertyId ?? null,
      sender_id: userId,
      receiver_id: otherId,
      content,
    });

    if (error) {
      console.error("خطا در ارسال:", error);
      alert("خطا در ارسال پیام: " + error.message);
      setText(content);
    }
    setSending(false);
  }

  async function handleEdit(id: string) {
    if (!editText.trim()) return;
    const { error } = await supabase
      .from("messages")
      .update({ content: editText.trim(), edited_at: new Date().toISOString() })
      .eq("id", id);

    if (error) return alert(error.message);
    setEditingId(null);
    setEditText("");
  }

  async function handleDelete(id: string) {
    if (!confirm("این پیام حذف شود؟")) return;
    const { error } = await supabase
      .from("messages")
      .update({ is_deleted: true, content: "این پیام حذف شد" })
      .eq("id", id);

    if (error) return alert(error.message);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-[2000] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md h-[85vh] sm:h-[600px] rounded-t-2xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* هدر */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-white/20 p-2 rounded-full">
              <MessageCircle size={18} />
            </div>
            <div>
              <p className="font-bold text-sm">{otherName}</p>
              <p className="text-[10px] text-emerald-100">چت آنلاین</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-white/20 rounded-lg">
            <X size={20} />
          </button>
        </div>

        {/* پیام‌ها */}
        <div className="flex-1 overflow-y-auto p-4 bg-gradient-to-b from-slate-50 to-emerald-50/30 space-y-2">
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
              const isEditing = editingId === m.id;
              return (
                <div
                  key={m.id}
                  className={`flex ${isMine ? "justify-start" : "justify-end"} group`}
                >
                  <div className="max-w-[80%] relative">
                    {isEditing ? (
                      <div className="bg-white border-2 border-emerald-500 rounded-2xl p-2 flex items-center gap-2">
                        <input
                          type="text"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="px-2 py-1 text-sm focus:outline-none w-48"
                          autoFocus
                        />
                        <button
                          onClick={() => handleEdit(m.id)}
                          className="bg-emerald-600 text-white p-1.5 rounded-lg"
                        >
                          <Check size={14} />
                        </button>
                        <button
                          onClick={() => { setEditingId(null); setEditText(""); }}
                          className="bg-slate-200 p-1.5 rounded-lg"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div
                        className={`px-3 py-2 rounded-2xl text-sm ${
                          m.is_deleted
                            ? "bg-slate-100 text-slate-400 italic border border-slate-200"
                            : isMine
                            ? "bg-gradient-to-br from-emerald-600 to-teal-600 text-white rounded-br-sm"
                            : "bg-white text-slate-700 border border-slate-200 rounded-bl-sm"
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">
                          {m.is_deleted ? (
                            <span className="flex items-center gap-1">
                              <Ban size={12} /> این پیام حذف شد
                            </span>
                          ) : (
                            m.content
                          )}
                        </p>
                        <div className="flex items-center justify-between gap-2 mt-1">
                          <p
                            className={`text-[10px] ${
                              isMine && !m.is_deleted ? "text-emerald-100" : "text-slate-400"
                            }`}
                          >
                            {new Date(m.created_at).toLocaleTimeString("fa-IR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                            {m.edited_at && " (ویرایش‌شده)"}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* دکمه‌های ویرایش/حذف برای پیام‌های خودم */}
                    {isMine && !m.is_deleted && !isEditing && (
                      <div className="absolute -left-16 top-1/2 -translate-y-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                        <button
                          onClick={() => { setEditingId(m.id); setEditText(m.content); }}
                          className="bg-white border border-slate-200 p-1.5 rounded-lg shadow-sm hover:bg-blue-50"
                          title="ویرایش"
                        >
                          <Pencil size={12} className="text-blue-600" />
                        </button>
                        <button
                          onClick={() => handleDelete(m.id)}
                          className="bg-white border border-slate-200 p-1.5 rounded-lg shadow-sm hover:bg-red-50"
                          title="حذف"
                        >
                          <Trash2 size={12} className="text-red-600" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* ارسال */}
        <form
          onSubmit={handleSend}
          className="border-t border-slate-200 p-3 flex items-center gap-2 bg-white"
        >
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="پیام خود را بنویسید..."
            className="flex-1 px-3 py-2.5 rounded-xl bg-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
          <button
            type="submit"
            disabled={!text.trim() || sending}
            className="bg-gradient-to-br from-emerald-600 to-teal-600 text-white p-2.5 rounded-xl hover:shadow-lg disabled:opacity-40 transition"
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
