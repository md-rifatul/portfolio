"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import { ContactMessage } from "@/types/api";
import { Mail, MailOpen, Trash2, Calendar, Reply, Sparkles, Inbox, User, AlertCircle } from "lucide-react";

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  const loadMessages = () => {
    setLoading(true);
    portfolioService
      .getMessages()
      .then((data) => {
        setMessages(data);
        if (data.length > 0 && !selectedMessage) {
          setSelectedMessage(data[0]);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const handleMarkAsRead = async (msg: ContactMessage) => {
    if (msg.isRead) return;
    try {
      await portfolioService.markMessageRead(msg.id);
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, isRead: true } : m))
      );
      if (selectedMessage?.id === msg.id) {
        setSelectedMessage((prev) => (prev ? { ...prev, isRead: true } : null));
      }
    } catch (err) {
      console.error("Failed to mark message as read", err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this message?")) return;
    try {
      await portfolioService.deleteMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (selectedMessage?.id === id) {
        setSelectedMessage(null);
      }
    } catch (err) {
      console.error("Failed to delete message", err);
    }
  };

  const handleSelectMessage = (msg: ContactMessage) => {
    setSelectedMessage(msg);
    if (!msg.isRead) {
      handleMarkAsRead(msg);
    }
  };

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Communications Hub
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Contact Inbox & Inquiries</h1>
          <p className="text-xs text-slate-400 mt-1">
            Read and respond to project inquiries, job invitations, and direct communications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-slate-900 border border-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-300">
            Total Messages: <strong className="text-white">{messages.length}</strong>
          </span>
          {unreadCount > 0 && (
            <span className="rounded-full bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 text-xs font-bold text-rose-400 animate-pulse">
              {unreadCount} Unread
            </span>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 rounded-2xl bg-slate-900/40 border border-slate-800/80 skeleton-shimmer" />
            ))}
          </div>
          <div className="lg:col-span-7 h-80 rounded-3xl bg-slate-900/40 border border-slate-800/80 skeleton-shimmer" />
        </div>
      ) : messages.length === 0 ? (
        <div className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-16 text-center text-slate-400 max-w-md mx-auto space-y-3">
          <div className="inline-flex rounded-2xl bg-slate-950 p-4 border border-slate-800 text-slate-600">
            <Inbox className="h-8 w-8" />
          </div>
          <h2 className="text-base font-bold text-white">Your inbox is empty</h2>
          <p className="text-xs text-slate-500">No contact messages received yet from the public contact page.</p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Messages List Column */}
          <div className="lg:col-span-5 space-y-3 max-h-[700px] overflow-y-auto pr-1 scrollbar-thin">
            {messages.map((msg) => {
              const isSelected = selectedMessage?.id === msg.id;
              return (
                <div
                  key={msg.id}
                  onClick={() => handleSelectMessage(msg)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? "border-emerald-500/50 bg-emerald-500/5 shadow-md shadow-emerald-500/5"
                      : "border-slate-800/80 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      {!msg.isRead ? (
                        <span className="h-2 w-2 rounded-full bg-rose-400" title="Unread" />
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-slate-700" />
                      )}
                      <span className="text-xs font-bold text-white truncate max-w-[150px]">{msg.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-medium">
                      {new Date(msg.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  </div>

                  <h3 className="text-xs font-semibold text-slate-200 truncate mb-1">{msg.subject}</h3>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{msg.message}</p>
                </div>
              );
            })}
          </div>

          {/* Message Reader Details Column */}
          <div className="lg:col-span-7">
            {selectedMessage ? (
              <div className="rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 sm:p-8 shadow-xl space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                        {selectedMessage.isRead ? "Read Message" : "New Inquiry"}
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-slate-500" />
                        {new Date(selectedMessage.createdAt).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "numeric",
                          minute: "numeric",
                        })}
                      </span>
                    </div>

                    <h2 className="text-2xl font-black text-white tracking-tight mt-2">{selectedMessage.subject}</h2>

                    <div className="flex items-center gap-2 mt-2 text-xs text-slate-300">
                      <User className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="font-semibold">{selectedMessage.name}</span>
                      <span className="text-slate-500 font-mono">({selectedMessage.email})</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject)}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition shadow-md shadow-emerald-500/20"
                    >
                      <Reply className="h-3.5 w-3.5" /> Reply by Email
                    </a>
                    <button
                      onClick={() => handleDelete(selectedMessage.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition"
                      title="Delete Message"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-800/80 bg-slate-950/70 p-6 text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed shadow-inner">
                  {selectedMessage.message}
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-12 text-center text-slate-500">
                Select a message from the list to view its full content.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
