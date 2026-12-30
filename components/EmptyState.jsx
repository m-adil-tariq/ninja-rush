// Shown when a list has nothing in it yet. Always points the person to a next action.
export default function EmptyState({ emoji = "⭐", title, text, children }) {
  return (
    <div className="glass flex flex-col items-center gap-3 p-8 text-center">
      <span className="text-5xl animate-bounce-soft" aria-hidden="true">{emoji}</span>
      <h3 className="font-display text-xl">{title}</h3>
      {text && <p className="max-w-md">{text}</p>}
      {children}
    </div>
  );
}
