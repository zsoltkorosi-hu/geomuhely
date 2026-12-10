import katex from 'katex'
import React, { useMemo } from 'react'

interface MathBlockProps {
  math: string
  display?: boolean
  className?: string
}

export function MathBlock({ math, display = false, className = '' }: MathBlockProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        // Hardened KaTeX options: never allow untrusted HTML/href injection or macro expansion DoS
        trust: false,
        maxExpand: 100,
        maxSize: 500,
      })
    } catch {
      return null
    }
  }, [math, display])

  if (html === null) {
    return <span className={className}>{math}</span>
  }

  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />
}

/** Splits a plain text fragment into inline `$...$` KaTeX math and plain text spans */
function renderInlineMath(fragment: string, keyPrefix: string) {
  const nodes: React.ReactNode[] = []
  const mathRe = /\$([^$]+)\$/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = mathRe.exec(fragment)) !== null) {
    if (m.index > last) {
      nodes.push(<span key={`${keyPrefix}-t-${i++}`}>{fragment.slice(last, m.index)}</span>)
    }
    nodes.push(<MathBlock key={`${keyPrefix}-m-${i++}`} math={m[1]} />)
    last = mathRe.lastIndex
  }
  if (last < fragment.length) {
    nodes.push(<span key={`${keyPrefix}-t-${i++}`}>{fragment.slice(last)}</span>)
  }
  return nodes
}

/**
 * Renders Hungarian prose containing `**bold**` spans and inline `$...$` KaTeX math
 * (including KaTeX math nested inside `**bold**` spans!).
 */
export function RichMathText({ text, className = '' }: { text: string; className?: string }) {
  const parts = useMemo(() => {
    const tokens: { type: 'normal' | 'bold'; content: string }[] = []
    const regex = /\*\*([^*]+)\*\*/g
    let lastIndex = 0
    let match: RegExpExecArray | null

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ type: 'normal', content: text.slice(lastIndex, match.index) })
      }
      tokens.push({ type: 'bold', content: match[1] })
      lastIndex = regex.lastIndex
    }
    if (lastIndex < text.length) {
      tokens.push({ type: 'normal', content: text.slice(lastIndex) })
    }
    return tokens
  }, [text])

  return (
    <span className={className}>
      {parts.map((part, idx) =>
        part.type === 'bold' ? (
          <strong key={idx}>{renderInlineMath(part.content, `b-${idx}`)}</strong>
        ) : (
          <span key={idx}>{renderInlineMath(part.content, `n-${idx}`)}</span>
        )
      )}
    </span>
  )
}
