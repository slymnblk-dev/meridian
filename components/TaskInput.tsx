'use client';
import { useState } from 'react';

export function TaskInput({ placeholder, className, onAdd }: { placeholder: string; className: string; onAdd: (name: string) => void }) {
  const [text, setText] = useState('');
  return (
    <input value={text} maxLength={60} aria-label={placeholder} placeholder={placeholder} enterKeyHint="done" className={className}
      onChange={(e) => setText(e.target.value)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        if (text.trim()) { onAdd(text.trim()); setText(''); }
      }} />
  );
}
