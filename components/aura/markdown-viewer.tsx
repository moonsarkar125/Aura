"use client"

import React from "react"
import { Check, Copy } from "lucide-react"

interface MarkdownViewerProps {
  text: string
}

export function MarkdownViewer({ text }: MarkdownViewerProps) {
  // Regex to split text into code blocks and normal blocks
  const parts = text.split(/(```[\s\S]*?```)/g)

  return (
    <div className="space-y-2 leading-relaxed break-words">
      {parts.map((part, index) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          // It's a code block
          const match = part.match(/```(\w*)\n([\s\S]*?)```/)
          const lang = match ? match[1] : ""
          const code = match ? match[2] : part.slice(3, -3)
          return <CodeBlock key={index} code={code.trim()} language={lang} />
        } else {
          // Normal block, split by lines and parse bold, inline code, bullets
          const lines = part.split("\n")
          return (
            <div key={index} className="space-y-1">
              {lines.map((line, lineIdx) => {
                // Bullet points
                if (line.trim().startsWith("* ") || line.trim().startsWith("- ")) {
                  const content = line.trim().substring(2)
                  return (
                    <ul key={lineIdx} className="list-disc pl-4 space-y-0.5 my-1">
                      <li>{renderInlineStyles(content)}</li>
                    </ul>
                  )
                }
                // Numbered list
                const numMatch = line.trim().match(/^(\d+)\.\s(.*)/)
                if (numMatch) {
                  return (
                    <ol key={lineIdx} className="list-decimal pl-4 space-y-0.5 my-1" start={parseInt(numMatch[1])}>
                      <li>{renderInlineStyles(numMatch[2])}</li>
                    </ol>
                  )
                }
                // Regular line
                if (line.trim() === "") {
                  return <div key={lineIdx} className="h-1" />
                }
                return (
                  <p key={lineIdx} className="text-xs text-silver">
                    {renderInlineStyles(line)}
                  </p>
                )
              })}
            </div>
          )
        }
      })}
    </div>
  )
}

function renderInlineStyles(text: string): React.ReactNode[] {
  // Parse bold (**text**) and inline code (`code`)
  // We can tokenise the string
  const tokens: React.ReactNode[] = []
  let currentIndex = 0

  // Regex matches **bold** or `code`
  const regex = /(\*\*.*?\*\*|`.*?`)/g
  const matches = [...text.matchAll(regex)]

  if (matches.length === 0) {
    return [text]
  }

  matches.forEach((match, matchIdx) => {
    const matchText = match[0]
    const matchOffset = match.index || 0

    // Add preceding text
    if (matchOffset > currentIndex) {
      tokens.push(text.substring(currentIndex, matchOffset))
    }

    if (matchText.startsWith("**") && matchText.endsWith("**")) {
      tokens.push(
        <strong key={`b-${matchIdx}`} className="font-bold text-foreground font-semibold">
          {matchText.slice(2, -2)}
        </strong>
      )
    } else if (matchText.startsWith("`") && matchText.endsWith("`")) {
      tokens.push(
        <code key={`c-${matchIdx}`} className="rounded bg-secondary/80 border border-border px-1 py-0.5 font-mono text-[10px] text-pink-400">
          {matchText.slice(1, -1)}
        </code>
      )
    }

    currentIndex = matchOffset + matchText.length
  })

  // Add trailing text
  if (currentIndex < text.length) {
    tokens.push(text.substring(currentIndex))
  }

  return tokens
}

function CodeBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  return (
    <div className="relative my-2 rounded-lg border border-border bg-black/40 overflow-hidden font-mono text-[10px]">
      <div className="flex items-center justify-between border-b border-border bg-secondary/20 px-3 py-1.5 text-muted-foreground text-[9px]">
        <span>{language || "code"}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-foreground transition-colors"
        >
          {copied ? (
            <>
              <Check className="size-3 text-green-400" />
              <span className="text-green-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="size-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-silver leading-normal whitespace-pre">
        <code>{code}</code>
      </pre>
    </div>
  )
}
