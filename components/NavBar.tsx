import type { Go } from '@/lib/view';

const items = [
  { name: 'home', label: 'Home', icon: <circle cx="12" cy="12" r="7" /> },
  { name: 'day', label: 'Day', icon: <path d="M5 7h14M5 12h14M5 17h14" /> },
  { name: 'week', label: 'Week', icon: <path d="M6 19v-7M12 19V5M18 19v-10" /> },
] as const;

export function NavBar({ active, go }: { active: 'home' | 'day' | 'week'; go: Go }) {
  return (
    <nav aria-label="Main" className="flex flex-none gap-1 rounded-[32px] bg-card p-1">
      {items.map((i) => (
        <button key={i.name} type="button" aria-current={active === i.name ? 'page' : undefined} onClick={() => go({ name: i.name })}
          className={`flex h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[26px] text-sm font-extrabold ${active === i.name ? 'bg-accent text-on-accent' : 'text-ink'}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">{i.icon}</svg>
          {i.label}
        </button>
      ))}
    </nav>
  );
}
