// A short success or error message at the bottom of the screen. Click it to close.
export default function Toast({ toast, onClose }) {
  return (
    <div aria-live="polite" className="fixed inset-x-4 bottom-4 z-50 flex justify-center">
      {toast && (
        <button onClick={onClose} className={`rounded-full px-6 py-3 font-bold shadow-xl ${toast.ok ? "bg-lime text-[#1b1040]" : "bg-pink text-white"}`}>
          {toast.text} ✕
        </button>
      )}
    </div>
  );
}
