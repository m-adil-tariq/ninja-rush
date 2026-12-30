// Round icon-only button. `label` is what screen readers say.
export default function IconButton({ label, className = "", children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`grid h-11 w-11 place-items-center rounded-full border-2 border-white/60 bg-white/40 transition hover:scale-110 dark:bg-white/10 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
