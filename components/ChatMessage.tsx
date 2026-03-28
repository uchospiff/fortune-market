import { Message } from "ai";

interface ChatMessageProps {
  message: Message;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isAssistant = message.role === "assistant";

  return (
    <div className={`flex ${isAssistant ? "justify-start" : "justify-end"}`}>
      <div
        className={`max-w-xs rounded-lg px-4 py-3 md:max-w-md lg:max-w-lg ${
          isAssistant
            ? "bg-secondary/10 text-foreground"
            : "bg-primary text-white"
        }`}
      >
        <p className="whitespace-pre-wrap text-sm leading-relaxed">
          {message.content}
        </p>
      </div>
    </div>
  );
}
