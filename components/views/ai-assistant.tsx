'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Send, User, ArrowUp, Lightbulb, CheckSquare, BarChart3, Calendar, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const suggestions = [
  { icon: CheckSquare, label: 'Prioritize my tasks', description: 'Get an AI-powered task priority recommendation' },
  { icon: BarChart3, label: 'Weekly productivity report', description: 'Summary of your performance this week' },
  { icon: Calendar, label: 'Schedule planning', description: 'Optimize your calendar for next week' },
  { icon: Lightbulb, label: 'Goal strategy advice', description: 'Get insights on reaching your goals faster' },
]

const defaultMessages: Message[] = [
  {
    id: '1',
    role: 'assistant',
    content: "Hello Jane! I'm your FlowOS AI assistant. I have full context of your tasks, projects, goals, and schedule. How can I help you be more productive today?",
    timestamp: new Date(),
  },
]

const aiReplies: Record<string, string> = {
  default: "Based on your current workload, I recommend focusing on **Set up CI/CD pipeline** (urgent, due Aug 7) and **Integrate Stripe billing** (high priority) first. You have 6.2 hours tracked today — great progress! Your **Product Redesign** project at 42% progress needs attention this week to hit your Q3 deadline.\n\nWould you like me to create a time-blocked schedule for tomorrow?",
  prioritize: "Here's your AI-prioritized task list for today:\n\n**1. Set up CI/CD pipeline** — Urgent, due Aug 7 (🔴 2 days)\n**2. Integrate Stripe billing** — High, due Aug 15 (4.5h remaining)\n**3. Design the new onboarding flow** — High, due Aug 10 (5h remaining)\n**4. User interviews — week 32** — Medium, this week\n\nI suggest time-blocking 2h blocks with 30min breaks. Want me to add these to your calendar?",
  report: "**Your Weekly Productivity Report**\n\n📊 **Tasks:** 53 completed out of 68 created (78% rate)\n⏱️ **Time tracked:** 38.2 hours\n🎯 **Goals:** 3 of 4 on track\n🔥 **Best streak:** Morning Review (21 days)\n\n**Highlights:** Your peak productivity hours are 9-11 AM and 2-4 PM. Tuesday was your most productive day with 12 tasks completed.\n\n**Opportunities:** Optimize Monday mornings — you complete 30% fewer tasks before noon on Mondays.",
}

export function AIAssistantView() {
  const [messages, setMessages] = useState<Message[]>(defaultMessages)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text?: string) => {
    const content = (text ?? input).trim()
    if (!content) return

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content, timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    await new Promise(r => setTimeout(r, 900 + Math.random() * 600))

    const lc = content.toLowerCase()
    const reply =
      lc.includes('priorit') ? aiReplies.prioritize
      : lc.includes('report') || lc.includes('week') ? aiReplies.report
      : aiReplies.default

    const aiMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: reply, timestamp: new Date() }
    setMessages(prev => [...prev, aiMsg])
    setLoading(false)
  }

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-border bg-background/60 backdrop-blur-sm shrink-0">
        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-foreground">FlowOS AI</h2>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs text-muted-foreground">Online · Full context access</span>
          </div>
        </div>
        <button
          onClick={() => setMessages(defaultMessages)}
          className="ml-auto p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
          aria-label="Reset conversation"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        <AnimatePresence initial={false}>
          {messages.map(msg => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={cn('flex gap-3', msg.role === 'user' && 'flex-row-reverse')}
            >
              {/* Avatar */}
              <div className={cn(
                'w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5',
                msg.role === 'assistant' ? 'bg-primary/10' : 'bg-gradient-to-br from-primary to-chart-2',
              )}>
                {msg.role === 'assistant'
                  ? <Sparkles className="w-4 h-4 text-primary" />
                  : <span className="text-xs font-bold text-white">JD</span>
                }
              </div>

              {/* Bubble */}
              <div className={cn(
                'max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
                msg.role === 'assistant'
                  ? 'bg-card border border-border shadow-card text-foreground'
                  : 'bg-primary text-primary-foreground',
              )}>
                <FormattedMessage content={msg.content} />
                <p className={cn('text-[10px] mt-2', msg.role === 'assistant' ? 'text-muted-foreground' : 'text-primary-foreground/60')} suppressHydrationWarning>
                  {msg.timestamp.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Loading */}
        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3"
          >
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <div className="bg-card border border-border rounded-2xl px-4 py-3 flex items-center gap-1.5">
              {[0, 0.15, 0.3].map(delay => (
                <motion.div
                  key={delay}
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay }}
                  className="w-1.5 h-1.5 rounded-full bg-muted-foreground"
                />
              ))}
            </div>
          </motion.div>
        )}

        {/* Suggestions (when only default message) */}
        {messages.length === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 gap-3 mt-4"
          >
            {suggestions.map((s, i) => {
              const Icon = s.icon
              return (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 + i * 0.06 }}
                  onClick={() => sendMessage(s.label)}
                  className="flex items-start gap-3 p-4 rounded-xl bg-card border border-border hover:border-primary/30 hover:bg-primary/5 transition-all text-left group"
                >
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-foreground">{s.label}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{s.description}</p>
                  </div>
                </motion.button>
              )
            })}
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-6 pb-6 shrink-0">
        <div className="relative bg-card border border-border rounded-2xl shadow-card focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-ring transition-all">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask anything about your tasks, schedule, or goals..."
            rows={1}
            className="w-full px-4 pt-3.5 pb-12 text-sm text-foreground bg-transparent resize-none outline-none placeholder:text-muted-foreground leading-relaxed"
          />
          <div className="absolute bottom-3 right-3 flex items-center gap-2">
            <span className="text-xs text-muted-foreground">↵ Send</span>
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              className="w-8 h-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40 hover:bg-primary/90 transition-all"
              aria-label="Send message"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
        <p className="text-center text-[10px] text-muted-foreground mt-2">
          AI has access to your tasks, projects, goals, calendar, and habits
        </p>
      </div>
    </div>
  )
}

function FormattedMessage({ content }: { content: string }) {
  const parts = content.split(/(\*\*[^*]+\*\*)/g)
  return (
    <>
      {content.split('\n').map((line, i) => (
        <div key={i} className={i > 0 ? 'mt-1' : ''}>
          {line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
            part.startsWith('**') && part.endsWith('**')
              ? <strong key={j}>{part.slice(2, -2)}</strong>
              : part
          )}
        </div>
      ))}
    </>
  )
}
