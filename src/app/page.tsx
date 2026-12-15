"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Send, Square, ArrowDown } from "lucide-react";
import { Header } from "@/components/Header";
import { ProfileSidebar } from "@/components/ProfileSidebar";
import { ChatMessage, MessageItem } from "@/components/ChatMessage";

const INTRO_TEXT = `Hello! I'm Ian Bharrat's Portfolio AI Agent.

I can answer questions regarding Ian's background, qualifications, and career goals.`;

export default function Home() {
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: "welcome-message",
      role: "assistant",
      content: "",
      timestamp: "Just now",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isIntroTyping, setIsIntroTyping] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const typingTickerCancelRef = useRef<(() => void) | null>(null);
  const introRafRef = useRef<number | null>(null);

  // Auto-scroll logic
  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  }, []);

  useEffect(() => {
    if (!chatContainerRef.current) {
      scrollToBottom("smooth");
      return;
    }
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 180;
    if (isNearBottom) {
      scrollToBottom(isLoading || isIntroTyping ? "auto" : "smooth");
    }
  }, [messages, isLoading, isIntroTyping, scrollToBottom]);

  // Smooth 60fps fluid typing effect for intro welcome message
  const startIntroTyping = useCallback(() => {
    if (introRafRef.current) cancelAnimationFrame(introRafRef.current);
    setIsIntroTyping(true);

    const startTime = performance.now();
    const charsPerSecond = 48; // fluid, editorial reading cadence
    let lastCharCount = -1;

    const frame = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const targetCharCount = Math.min(
        Math.floor(elapsed * charsPerSecond),
        INTRO_TEXT.length
      );

      if (targetCharCount !== lastCharCount) {
        lastCharCount = targetCharCount;
        const currentText = INTRO_TEXT.slice(0, targetCharCount);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === "welcome-message" ? { ...msg, content: currentText } : msg
          )
        );
      }

      if (targetCharCount < INTRO_TEXT.length) {
        introRafRef.current = requestAnimationFrame(frame);
      } else {
        introRafRef.current = null;
        setIsIntroTyping(false);
      }
    };

    introRafRef.current = requestAnimationFrame(frame);
  }, []);

  useEffect(() => {
    startIntroTyping();
    return () => {
      if (introRafRef.current) cancelAnimationFrame(introRafRef.current);
    };
  }, [startIntroTyping]);

  // Monitor scroll position
  const handleScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 150;
    setShowScrollBottom(!isNearBottom);
  };

  // Adjust textarea height dynamically
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        180
      )}px`;
    }
  };

  // Submit message
  const sendMessage = async (contentToSend?: string) => {
    const text = (contentToSend || input).trim();
    if (!text || isLoading) return;

    // If intro was still typing, finish it immediately
    if (isIntroTyping) {
      if (introRafRef.current) cancelAnimationFrame(introRafRef.current);
      setIsIntroTyping(false);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === "welcome-message" ? { ...msg, content: INTRO_TEXT } : msg
        )
      );
    }

    const userMessage: MessageItem = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    setIsLoading(true);

    const assistantId = (Date.now() + 1).toString();
    const assistantPlaceholder: MessageItem = {
      id: assistantId,
      role: "assistant",
      content: "",
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, assistantPlaceholder]);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const apiMessages = newMessages
        .filter((m) => m.id !== "welcome-message")
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(
          errorData.error || `HTTP error! Status: ${res.status}`
        );
      }

      if (!res.body) {
        throw new Error("ReadableStream not supported on this browser.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      let incomingFullText = "";
      let displayedLength = 0;
      let streamFinished = false;
      let isCancelled = false;
      let rafId: number | null = null;

      // 60fps fluid ease-out typewriter loop
      const typeWriterPromise = new Promise<void>((resolve) => {
        let lastTime = performance.now();

        const tick = (now: number) => {
          if (isCancelled) {
            resolve();
            return;
          }

          const elapsedMs = now - lastTime;

          const diff = incomingFullText.length - displayedLength;

          if (diff > 0) {
            let step = 1;
            if (diff > 80) {
              step = Math.ceil(diff * 0.16);
            } else if (diff > 30) {
              step = Math.ceil(diff * 0.12);
            } else if (diff > 10) {
              step = Math.ceil(diff * 0.08);
            } else {
              // Smooth human typing cadence on small tail (~18ms per char)
              step = elapsedMs >= 16 ? 1 : 0;
            }

            if (step > 0) {
              lastTime = now;
              displayedLength = Math.min(displayedLength + step, incomingFullText.length);
              const currentText = incomingFullText.slice(0, displayedLength);

              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantId ? { ...msg, content: currentText } : msg
                )
              );
            }
          }

          if (streamFinished && displayedLength >= incomingFullText.length) {
            resolve();
            return;
          }

          rafId = requestAnimationFrame(tick);
        };

        rafId = requestAnimationFrame(tick);
      });

      typingTickerCancelRef.current = () => {
        isCancelled = true;
        if (rafId) cancelAnimationFrame(rafId);
        if (incomingFullText) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantId ? { ...msg, content: incomingFullText } : msg
            )
          );
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          streamFinished = true;
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        incomingFullText += chunk;
      }

      // Wait until the typewriter finishes printing all text
      await typeWriterPromise;
      typingTickerCancelRef.current = null;
    } catch (err: unknown) {
      if ((err as Error).name === "AbortError") {
        console.log("Stream stopped by user");
      } else {
        const errorMessage = (err as Error).message || "An error occurred";
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? {
                  ...msg,
                  content: `Connection Error: ${errorMessage}. Please verify the OpenAI API key in your environment.`,
                }
              : msg
          )
        );
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const stopGenerating = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    if (typingTickerCancelRef.current) {
      typingTickerCancelRef.current();
    }
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    if (typingTickerCancelRef.current) {
      typingTickerCancelRef.current();
    }
    if (introRafRef.current) {
      cancelAnimationFrame(introRafRef.current);
    }
    setIsLoading(false);
    setMessages([
      {
        id: "welcome-message",
        role: "assistant",
        content: "",
        timestamp: "Just now",
      },
    ]);
    startIntroTyping();
  };

  return (
    <div className="relative flex flex-col h-screen paper-canvas text-[#f2e6ea] overflow-hidden font-sans">
      {/* Rough bump-mapped construction paper relief + organic pulp mottling */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-50 paper-rough-tooth opacity-[0.17] mix-blend-soft-light"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-50 paper-pulp-mottle opacity-[0.11] mix-blend-overlay"
      />

      {/* Top Header */}
      <Header
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onClearChat={clearChat}
        hasMessages={messages.length > 1}
      />

      {/* Main Container */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Chat Area */}
        <main className="flex-1 flex flex-col h-full relative">
          {/* Messages Scroll Area */}
          <div
            ref={chatContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 scroll-smooth"
          >
            <div className="max-w-3xl mx-auto space-y-5">
              {/* Chat Message List */}
              {messages.map((message, index) => {
                const isLastMessage = index === messages.length - 1;
                const isStreamingMessage =
                  message.id === "welcome-message"
                    ? isIntroTyping
                    : isLastMessage && isLoading;

                return (
                  <ChatMessage
                    key={message.id}
                    message={message}
                    isStreaming={isStreamingMessage}
                  />
                );
              })}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Scroll to bottom button */}
          {showScrollBottom && (
            <button
              onClick={() => scrollToBottom("smooth")}
              className="absolute bottom-24 right-6 z-20 p-2 rounded-full paper-button text-[#eadde1] hover:text-[#f7eef1] transition-colors"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
          )}

          {/* Input Area - Layered matte construction paper bar */}
          <div className="p-4 sm:p-5 border-t border-[#54243a] paper-bar">
            <div className="max-w-3xl mx-auto space-y-2">
              {/* Text Input Box */}
              <div className="relative flex items-end rounded-xl paper-card focus-within:border-[#853a5b] transition-colors">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={handleTextareaChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask a question about Ian's experience or background..."
                  rows={1}
                  disabled={isLoading}
                  className="w-full resize-none bg-transparent py-3 pl-4 pr-24 text-sm font-medium text-[#f2e6ea] placeholder-[#a88b97] focus:outline-none max-h-44 disabled:opacity-60"
                />

                <div className="absolute right-2 bottom-2 flex items-center gap-1.5">
                  {isLoading ? (
                    <button
                      onClick={stopGenerating}
                      title="Stop generating"
                      className="p-1.5 rounded-lg paper-button text-[#f2e6ea] transition-colors"
                    >
                      <Square className="w-4 h-4 fill-[#f2e6ea]" />
                    </button>
                  ) : (
                    <button
                      onClick={() => sendMessage()}
                      disabled={!input.trim()}
                      title="Send message (Enter)"
                      className="p-1.5 rounded-lg paper-button text-[#fcf5f7] disabled:opacity-35 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Subtitle / Footer notes */}
              <div className="flex items-center justify-between text-[11px] font-medium text-[#a88b97] px-1">
                <span>Grounded in Ian Bharrat&apos;s resume, projects, and credentials</span>
                <span className="hidden sm:inline">Press Enter to send</span>
              </div>
            </div>
          </div>
        </main>

        {/* Profile Sidebar */}
        <ProfileSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onSelectPrompt={(prompt) => {
            setSidebarOpen(false);
            sendMessage(prompt);
          }}
        />
      </div>
    </div>
  );
}
