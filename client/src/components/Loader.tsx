export default function Loader({ size = 6 }: { size?: number }) {
  const cls = `h-${size} w-${size} animate-spin rounded-full border-4 border-t-transparent border-gray-300`;
  // Tailwind dynamic sizes in classnames above may not work if not configured; use inline style fallback
  return (
    <div className="flex items-center justify-center">
      <div
        className="animate-spin rounded-full border-4 border-t-transparent border-gray-300"
        style={{ width: size * 4, height: size * 4 }}
        aria-hidden
      />
    </div>
  );
}
