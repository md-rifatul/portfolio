"use client";

import { useCallback, useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import { ContactMessage } from "@/types/api";
import { Trash2, Calendar, Reply, Sparkles, Inbox, User } from "lucide-react";

export default function AdminMessagesPage() {
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  const loadMessages = useCallback(() => {
    portfolioService
      .getMessages()
      .then((data) => {
        setMessages(data);
        setSelectedMessage((current) => current || data[0] || null);
      })
      .catch((error: unknown) => setError(error instanceof Error ? error.message : "Unable to load content. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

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
      setError(err instanceof Error ? err.message : "Failed to mark message as read. Please try again.");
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
      setError(err instanceof Error ? err.message : "Failed to delete message. Please try again.");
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
      {error && <div role="alert" className="admin-floating-error"><span>{error}</span><button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button></div>}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-700 uppercase tracking-widest mb-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Communications Hub
          </div>
          <h1 className="text-3xl font-semibold text-slate-900 tracking-tight">Contact Inbox & Inquiries</h1>
          <p className="text-sm text-slate-500 mt-1">
            Read and respond to project inquiries, job invitations, and direct communications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white border border-stone-200 px-3.5 py-1.5 text-sm font-semibold text-slate-700">
            Total Messages: <strong className="text-slate-900">{messages.length}</strong>
          </span>
          {unreadCount > 0 && (
            <span className="rounded-full bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 text-sm font-bold text-rose-700">
              {unreadCount} Unread
            </span>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 rounded-2xl bg-white border border-stone-200 skeleton-shimmer" />
            ))}
          </div>
          <div className="lg:col-span-7 h-80 rounded-3xl bg-white border border-stone-200 skeleton-shimmer" />
        </div>
      ) : messages.length === 0 ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-16 text-center text-slate-500 max-w-md mx-auto space-y-3">
          <div className="inline-flex rounded-2xl bg-stone-50 p-4 border border-stone-200 text-slate-600">
            <Inbox className="h-8 w-8" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Your inbox is empty</h2>
          <p className="text-sm text-slate-500">No contact messages received yet from the public contact page.</p>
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
                      ? "border-orange-600/50 bg-orange-600/5 shadow-md shadow-orange-600/5"
                      : "border-stone-200 bg-white hover:border-stone-300 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      {!msg.isRead ? (
                        <span className="h-2 w-2 rounded-full bg-rose-400" title="Unread" />
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-stone-200" />
                      )}
                      <span className="text-sm font-bold text-slate-900 truncate max-w-[150px]">{msg.name}</span>
                    </div>
                    <span className="text-xs text-slate-500 font-medium">
                      {new Date(msg.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-slate-700 truncate mb-1">{msg.subject}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{msg.message}</p>
                </div>
              );
            })}
          </div>

          {/* Message Reader Details Column */}
          <div className="lg:col-span-7">
            {selectedMessage ? (
              <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-xl space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-orange-700 bg-orange-600/10 px-2.5 py-0.5 rounded-full border border-orange-600/20">
                        {selectedMessage.isRead ? "Read Message" : "New Inquiry"}
                      </span>
                      <span className="text-sm text-slate-500 flex items-center gap-1">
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

                    <h2 className="text-2xl font-semibold text-slate-900 tracking-tight mt-2">{selectedMessage.subject}</h2>

                    <div className="flex items-center gap-2 mt-2 text-sm text-slate-700">
                      <User className="h-3.5 w-3.5 text-orange-700" />
                      <span className="font-semibold">{selectedMessage.name}</span>
                      <span className="text-slate-500 font-mono">({selectedMessage.email})</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject)}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-100 to-orange-100 px-4 py-2 text-sm font-bold text-slate-950 hover:from-orange-200 hover:to-orange-200 transition shadow-md shadow-none"
                    >
                      <Reply className="h-3.5 w-3.5" /> Reply by Email
                    </a>
                    <button
                      onClick={() => handleDelete(selectedMessage.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 hover:bg-rose-500/20 transition"
                      title="Delete Message"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-6 text-sm sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed shadow-inner">
                  {selectedMessage.message}
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center text-slate-500">
                Select a message from the list to view its full content.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
