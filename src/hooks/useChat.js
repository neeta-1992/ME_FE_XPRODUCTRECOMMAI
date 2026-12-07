import { useEffect, useState } from 'react';
import { getReply, STAGES } from '../utils/chatLogic';
import { KEYS, load, save } from '../utils/storage';

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const newChat = () => ({
  id: makeId(),
  messages: [],
  stage: STAGES.PRODUCT,
  product: null,
  rating: 0,
  feedback: '',
});

const upsert = (list, chat) => {
  const old = list.find((c) => c.id === chat.id);
  const record = { ...chat, savedAt: old?.savedAt ?? new Date().toISOString() };
  return old ? list.map((c) => (c.id === chat.id ? record : c)) : [record, ...list];
};

export default function useChat() {
  const [chat, setChat] = useState(newChat);
  const [conversations, setConversations] = useState(() => load(KEYS.conversations, []));

  useEffect(() => save(KEYS.conversations, conversations), [conversations]);

  // Once a conversation has been saved, keep the saved copy up to date.
  useEffect(() => {
    setConversations((list) =>
      list.some((c) => c.id === chat.id) ? upsert(list, chat) : list
    );
  }, [chat]);

  const send = (input) => {
    const text = input.trim();
    if (!text) return;
    setChat((prev) => {
      const reply = getReply(text, prev.stage, prev.product);
      const time = new Date().toISOString();
      return {
        ...prev,
        stage: reply.stage,
        product: reply.product,
        messages: [
          ...prev.messages,
          { id: makeId(), sender: 'user', text, time },
          { id: makeId(), sender: 'ai', text: reply.text, options: reply.options, time },
        ],
      };
    });
  };

  const rateMessage = (messageId, feedback) => {
    setChat((prev) => ({
      ...prev,
      messages: prev.messages.map((m) =>
        m.id === messageId ? { ...m, feedback: { ...m.feedback, ...feedback } } : m
      ),
    }));
    const all = load(KEYS.feedback, {});
    save(KEYS.feedback, { ...all, [messageId]: { ...all[messageId], ...feedback } });
  };

  const saveChat = () => {
    if (!chat.messages.length) return false;
    setConversations((list) => upsert(list, chat));
    return true;
  };

  const endChat = (rating, feedback) => {
    const updated = { ...chat, rating, feedback };
    setChat(updated);
    setConversations((list) => upsert(list, updated));
  };

  const startNew = () => {
    saveChat();
    setChat(newChat());
  };

  return { chat, conversations, send, rateMessage, saveChat, endChat, startNew };
}
