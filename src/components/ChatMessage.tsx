import type { Message } from '../types/index.js';
import { MarkdownRenderer } from './MarkdownRenderer';
import { User, Bot } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const { theme } = useTheme();
  const isUser = message.role === 'user';

  return (
    <div
      className={`w-full py-6 px-4 ${
        isUser
          ? 'bg-user-msg-light dark:bg-user-msg-dark'
          : 'bg-assistant-msg-light dark:bg-assistant-msg-dark'
      }`}
    >
      <div className="max-w-3xl mx-auto flex gap-4">
        {/* Avatar */}
        <div
          className={`flex-shrink-0 w-8 h-8 rounded-sm flex items-center justify-center ${
            isUser
              ? 'bg-blue-600 text-white'
              : 'bg-green-600 text-white'
          }`}
        >
          {isUser ? <User size={20} /> : <Bot size={20} />}
        </div>

        {/* Message Content */}
        <div className="flex-1 min-w-0">
          <div className="text-gray-900 dark:text-gray-100">
            {isUser ? (
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            ) : (
              <>
                <MarkdownRenderer content={message.content} isDark={theme === 'dark'} />
                {message.isStreaming && (
                  <span className="inline-block w-2 h-4 bg-gray-900 dark:bg-gray-100 animate-pulse ml-1" />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
