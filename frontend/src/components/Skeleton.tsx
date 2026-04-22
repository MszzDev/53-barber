export default function Skeleton({ className }: { className: string }) {
  return (
    <div
      className={`bg-[#1a1510] relative overflow-hidden rounded-xl ${className}`}
    >
      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#c5a059]/10 to-transparent animate-[shimmer_1.5s_infinite]"></div>
    </div>
  );
}
