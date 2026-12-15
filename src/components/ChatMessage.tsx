"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Sparkles, Copy, Check } from "lucide-react";

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const BLOCK_CONTAINERS = new Set([
  "root",
  "ul",
  "ol",
  "blockquote",
  "table",
  "thead",
  "tbody",
  "tr",
]);

const INLINE_WRAPPERS = new Set([
  "a",
  "code",
  "strong",
  "em",
  "del",
  "s",
  "span",
]);

const VOID_INLINE = new Set(["br", "img", "input"]);

function createCursorNode(): HastNode {
  return {
    type: "element",
    tagName: "span",
    properties: { className: ["cursor-modern"], ariaHidden: "true" },
    children: [],
  };
}

function isWhitespaceText(node: HastNode): boolean {
  return node.type === "text" && (!node.value || node.value.trim() === "");
}

function appendCursorToTree(node: HastNode, parentTag?: string): boolean {
  if (!node.children || node.children.length === 0) {
    if (node.type === "root") {
      node.children = [
        {
          type: "element",
          tagName: "p",
          properties: {},
          children: [createCursorNode()],
        },
      ];
      return true;
    }
    if (node.type === "element" && node.tagName !== "hr" && !VOID_INLINE.has(node.tagName || "")) {
      node.children = [createCursorNode()];
      return true;
    }
    return false;
  }

  let lastIdx = node.children.length - 1;
  const currentTag = node.tagName || node.type;
  const isBlockList =
    BLOCK_CONTAINERS.has(currentTag) ||
    (currentTag === "li" &&
      lastIdx > 0 &&
      node.children[lastIdx - 1]?.type === "element" &&
      node.children[lastIdx - 1]?.tagName === "p");

  if (isBlockList) {
    while (lastIdx >= 0 && isWhitespaceText(node.children[lastIdx])) {
      lastIdx--;
    }
  }

  if (lastIdx < 0) {
    if (node.type === "root") {
      node.children = [
        {
          type: "element",
          tagName: "p",
          properties: {},
          children: [createCursorNode()],
        },
      ];
      return true;
    }
    node.children.push(createCursorNode());
    return true;
  }

  const lastChild = node.children[lastIdx];

  if (lastChild.type === "text") {
    node.children.splice(lastIdx + 1, 0, createCursorNode());
    return true;
  }

  if (lastChild.type === "element") {
    const tag = lastChild.tagName || "";

    if (tag === "pre") {
      return appendCursorToTree(lastChild, "pre");
    }

    if (tag === "code" && parentTag === "pre") {
      return appendCursorToTree(lastChild, "code");
    }

    if (INLINE_WRAPPERS.has(tag) || VOID_INLINE.has(tag)) {
      node.children.splice(lastIdx + 1, 0, createCursorNode());
      return true;
    }

    if (tag === "hr") {
      node.children.splice(lastIdx + 1, 0, {
        type: "element",
        tagName: "p",
        properties: {},
        children: [createCursorNode()],
      });
      return true;
    }

    return appendCursorToTree(lastChild, tag);
  }

  node.children.push(createCursorNode());
  return true;
}

function rehypeInlineCursor() {
  return (tree: HastNode) => {
    appendCursorToTree(tree);
  };
}

const REMARK_PLUGINS = [remarkGfm];
const REHYPE_STREAMING_PLUGINS = [rehypeInlineCursor];

export interface MessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

interface ChatMessageProps {
  message: MessageItem;
  isStreaming?: boolean;
}

export function ChatMessage({ message, isStreaming = false }: ChatMessageProps) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const copyContent = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`group flex gap-3 max-w-3xl w-full transition-opacity ${
        isUser ? "ml-auto justify-end" : "mr-auto justify-start"
      }`}
    >
      {/* Assistant Avatar */}
      {!isUser && (
        <div className="flex-shrink-0 w-7 h-7 rounded-lg paper-card flex items-center justify-center text-[#d8c1ca] mt-0.5">
          <Sparkles className="w-3.5 h-3.5 text-[#f6a4b4]" />
        </div>
      )}

      {/* Message Bubble - Flat-laid scrapbook construction paper cutouts */}
      <div
        className={`relative max-w-[88%] sm:max-w-[82%] rounded-lg px-4 py-3 text-sm transition-all ${
          isUser
            ? "paper-bubble-user text-[#fcf5f7] rounded-tr-none"
            : "paper-bubble-assistant text-[#f2e8eb] rounded-tl-none"
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap leading-relaxed text-[0.93rem] font-medium tracking-tight">
            {message.content}
          </p>
        ) : (
          <div className="prose-dark overflow-hidden">
            <ReactMarkdown
              remarkPlugins={REMARK_PLUGINS}
              rehypePlugins={isStreaming ? REHYPE_STREAMING_PLUGINS : undefined}
              components={{
                a: ({ href, children }) => (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#f9b2c0] hover:text-[#ffd0d9] underline underline-offset-2 transition-colors"
                  >
                    {children}
                  </a>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc pl-5 my-2 space-y-1 text-[#f2e6ea]">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal pl-5 my-2 space-y-1 text-[#f2e6ea]">
                    {children}
                  </ol>
                ),
                li: ({ children }) => (
                  <li className="leading-relaxed">{children}</li>
                ),
                p: ({ children }) => (
                  <p className="leading-relaxed mb-2.5 last:mb-0 text-[#f2e6ea]">
                    {children}
                  </p>
                ),
                strong: ({ children }) => (
                  <strong className="font-semibold text-[#fcf5f7]">
                    {children}
                  </strong>
                ),
                code: ({ children, className }) => {
                  const isInline = !className;
                  if (isInline) {
                    return (
                      <code className="px-1.5 py-0.5 rounded bg-[#421b2d] border border-[#5d2941] text-[#f0cad5] font-mono text-[0.85em]">
                        {children}
                      </code>
                    );
                  }
                  return (
                    <div className="my-2 rounded-lg overflow-hidden border border-[#4a2033] bg-[#220c16]">
                      <div className="flex items-center justify-between px-3 py-1.5 bg-[#321321] border-b border-[#4a2033] text-xs text-[#c9b0ba] font-mono">
                        <span>Code</span>
                      </div>
                      <pre className="p-3 text-xs font-mono text-[#f2e6ea] overflow-x-auto">
                        <code>{children}</code>
                      </pre>
                    </div>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}

        {/* Message footer & copy action */}
        <div
          className={`flex items-center gap-2 mt-1.5 text-[11px] text-[#b496a3] ${
            isUser ? "justify-end" : "justify-between"
          }`}
        >
          {message.timestamp && <span>{message.timestamp}</span>}

          {!isUser && !isStreaming && (
            <button
              onClick={copyContent}
              title="Copy message"
              className="opacity-0 group-hover:opacity-100 flex items-center gap-1 text-[11px] text-[#b496a3] hover:text-[#f2e6ea] transition-opacity ml-auto"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-[#f497a8]" />
                  <span className="text-[#f497a8]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
