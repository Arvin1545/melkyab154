"use client";

import Link from "next/link";
import ChatList from "@/components/ChatList";
import { MessageCircle } from "lucide-react";

export default function MessagesPage() {
  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="flex items-center gap-2 mb-6">
        <MessageCircle className="text-blue-600" size={24} />
        <h1 className="text-2xl font-bold text-slate-800">پیام‌های من</h1>
      </div>

      <ChatList />

      <Link href="/" className="text-blue-600 text-sm mt-6 inline-block">
        ← بازگشت به صفحه اصلی
      </Link>
    </div>
  );
}
