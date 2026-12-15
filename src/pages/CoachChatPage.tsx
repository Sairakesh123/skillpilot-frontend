import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Bot, RotateCcw, Send, Sparkles, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/shared/PageHeader";
import * as api from "@/lib/api-client";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  content: string;
  createdAt: string;
}

const chatSchema = z.object({
  message: z.string().trim().min(1, "Enter a message or answer."),
});

type ChatFormValues = z.infer<typeof chatSchema>;

const STARTER_PROMPTS = [
  "Start a mock Java backend interview with me.",
  "Ask me a system design question about caching and rate limiting.",
  "Quiz me on Spring Boot transactions and JPA performance.",
  "Give me a medium Java coding question and evaluate my approach.",
];

export function CoachChatPage() {
  const [conversationId, setConversationId] = useState(
    () =>
      localStorage.getItem("skillpilot_coach_conv") ||
      `coach-${Date.now().toString(36)}`,
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = localStorage.getItem("skillpilot_coach_messages");
      return raw ? (JSON.parse(raw) as ChatMessage[]) : [];
    } catch {
      return [];
    }
  });
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const { register, handleSubmit, reset, watch } = useForm<ChatFormValues>({
    resolver: zodResolver(chatSchema),
    defaultValues: { message: "" },
  });
  const watchedMsg = watch("message");

  useEffect(() => {
    localStorage.setItem("skillpilot_coach_conv", conversationId);
  }, [conversationId]);

  useEffect(() => {
    localStorage.setItem(
      "skillpilot_coach_messages",
      JSON.stringify(messages.slice(-40)),
    );
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    reset({ message: "" });
    setSending(true);

    try {
      const res = await api.sendCoachChat(trimmed, conversationId);
      const reply =
        typeof res.data === "string"
          ? res.data
          : JSON.stringify(res.data, null, 2);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: reply,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      toast.error(api.apiError(err, "chat"));
    } finally {
      setSending(false);
    }
  };

  const resetConversation = () => {
    const nextId = `coach-${Date.now().toString(36)}`;
    setConversationId(nextId);
    setMessages([]);
    localStorage.removeItem("skillpilot_coach_messages");
    toast.info("Started a fresh AI Coach conversation");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Copilot Practice"
        title="AI Interview Coach"
        description="Freeform ChatGPT-style technical & Java mock interview powered by persistent Spring AI conversation memory."
        action={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="font-mono text-[11px]">
              ID: {conversationId.slice(0, 12)}
            </Badge>
            <Button variant="outline" size="sm" onClick={resetConversation}>
              <RotateCcw className="h-3.5 w-3.5" />
              New Chat
            </Button>
          </div>
        }
      />

      <Card className="flex min-h-[540px] flex-col overflow-hidden">
        <CardContent className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-6">
          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto pr-1">
            {messages.length === 0 ? (
              <div className="flex h-full min-h-[320px] flex-col items-center justify-center space-y-5 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-semibold text-foreground">
                    Practice anytime—no resume upload required
                  </h2>
                  <p className="max-w-md text-xs text-muted-foreground">
                    Your AI technical interviewer asks one focused question at a
                    time, evaluates your reasoning, and drills Java &amp; system
                    design concepts.
                  </p>
                </div>
                <div className="grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="rounded-xl border border-border bg-secondary/35 p-3 text-left text-xs text-foreground transition-colors hover:border-primary/40 hover:bg-secondary/70"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={
                    m.role === "user"
                      ? "flex items-start justify-end gap-3 pl-8 sm:pl-16"
                      : "flex items-start gap-3 pr-8 sm:pr-16"
                  }
                >
                  {m.role === "assistant" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}
                  <div
                    className={
                      m.role === "user"
                        ? "rounded-2xl border border-primary/25 bg-primary/10 px-4 py-3 text-sm leading-relaxed text-foreground"
                        : "rounded-2xl border border-border bg-secondary/40 px-4 py-3 text-sm leading-relaxed text-foreground"
                    }
                  >
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  </div>
                  {m.role === "user" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))
            )}
            {sending && (
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <Bot className="h-4 w-4 animate-pulse" />
                </div>
                <div className="rounded-2xl border border-border bg-secondary/40 px-4 py-3 text-xs text-muted-foreground">
                  Interviewer is thinking...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit((v) => sendMessage(v.message))}
            className="space-y-2 border-t border-border pt-4"
          >
            <Textarea
              rows={3}
              placeholder="Reply to your AI interviewer... (Press Ctrl+Enter to send)"
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                  e.preventDefault();
                  handleSubmit((v) => sendMessage(v.message))();
                }
              }}
              {...register("message")}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Context preserved via Spring AI ChatMemory
              </span>
              <Button
                type="submit"
                size="sm"
                loading={sending}
                disabled={!watchedMsg?.trim()}
              >
                <Send className="h-3.5 w-3.5" />
                Send
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

