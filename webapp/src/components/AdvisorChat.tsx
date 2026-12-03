import { useState, useRef, useEffect } from "react"
import ReactMarkdown from "react-markdown"
import { SendHorizontal } from "lucide-react"
import { useAdvisor } from "../context/AdvisorContext"

const SUGGESTIONS = [
    "What should I focus on this week?",
    "Which course is my biggest bottleneck?",
    "Summarize my upcoming exams and deadlines",
]

export function AdvisorChat() {
    const { messages, sendMessage, isStreaming } = useAdvisor()
    const [input, setInput] = useState("")
    const messagesEndRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!input.trim() || isStreaming) return
        sendMessage(input.trim())
        setInput("")
    }

    return (
        <div className="flex flex-col h-full min-h-0 bg-surface">
            <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3.5">
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col justify-center py-4">
                        <p className="text-[13.5px] text-ink-secondary mb-3">
                            Ask about your prerequisite chain, study load, or upcoming deadlines:
                        </p>
                        <div className="flex flex-col gap-2">
                            {SUGGESTIONS.map((suggestion) => (
                                <button
                                    key={suggestion}
                                    type="button"
                                    disabled={isStreaming}
                                    onClick={() => sendMessage(suggestion)}
                                    className="text-left text-[13px] text-ink bg-paper border border-rule rounded-[2px] px-3 py-2 hover:border-ink transition-colors disabled:opacity-50"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                        >
                            <div
                                className={
                                    msg.sender === "user"
                                        ? "bg-paper border border-rule rounded-[2px] px-3 py-2 text-[13.5px] text-ink max-w-[88%] whitespace-pre-wrap"
                                        : msg.text.startsWith("Error:")
                                          ? "border border-status-danger border-l-[3px] bg-status-danger-bg text-status-danger rounded-[2px] px-3 py-2 text-[13px] max-w-full"
                                          : "border-l-2 border-accent pl-3 text-[13.5px] text-ink leading-relaxed max-w-full"
                                }
                            >
                                {msg.text ? (
                                    msg.sender === "user" ? (
                                        msg.text
                                    ) : (
                                        <div className="space-y-2 [&_h1]:font-serif [&_h1]:text-[16px] [&_h1]:font-medium [&_h2]:font-serif [&_h2]:text-[15px] [&_h2]:font-medium [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-4 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:pl-4 [&_ol]:space-y-1 [&_code]:font-mono [&_code]:text-[12px] [&_code]:bg-paper [&_code]:px-1 [&_code]:py-0.5 [&_strong]:font-semibold">
                                            <ReactMarkdown>{msg.text}</ReactMarkdown>
                                        </div>
                                    )
                                ) : isStreaming ? (
                                    <span className="text-[12.5px] font-mono text-ink-secondary">
                                        Thinking…
                                    </span>
                                ) : (
                                    <span className="text-[12.5px] text-ink-secondary italic">
                                        No response received
                                    </span>
                                )}
                            </div>
                        </div>
                    ))
                )}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSubmit} className="border-t border-rule bg-surface flex shrink-0">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about your schedule…"
                    aria-label="Message Academic Advisor"
                    className="flex-1 bg-transparent px-3.5 py-3 text-[13.5px] text-ink placeholder:text-ink-secondary focus:outline-none"
                />
                <button
                    type="submit"
                    disabled={!input.trim() || isStreaming}
                    aria-label="Send message"
                    className="px-4 border-l border-rule text-ink hover:bg-ink hover:text-surface transition-colors disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 text-[13px] font-medium"
                >
                    <SendHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Send</span>
                </button>
            </form>
        </div>
    )
}
