const CHANNELS = [
  { name: 'Netflix', bg: 'bg-[#0b0b0b]', text: 'text-[#e50914]', label: 'NETFLIX', font: 'font-black tracking-tighter' },
  { name: 'Prime Video', bg: 'bg-[#0f1a2b]', text: 'text-white', label: 'prime video', font: 'italic font-semibold' },
  { name: 'Disney+', bg: 'bg-[#01143b]', text: 'text-white', label: 'Disney+', font: 'font-semibold tracking-tight' },
  { name: 'HBO Max', bg: 'bg-[#0a0a12]', text: 'text-white', label: 'MAX', font: 'font-black tracking-tight' },
  { name: 'Apple TV+', bg: 'bg-black', text: 'text-white', label: 'tv+', font: 'font-semibold' },
  { name: 'Hulu', bg: 'bg-[#0a0f0a]', text: 'text-[#1ce783]', label: 'hulu', font: 'font-black tracking-tight' },
  { name: 'Paramount+', bg: 'bg-[#0033a0]', text: 'text-white', label: 'Paramount+', font: 'font-semibold' },
  { name: 'Peacock', bg: 'bg-[#0b0b0b]', text: 'text-white', label: 'peacock', font: 'font-semibold italic' },
];

export default function ChannelsRow() {
  return (
    <section className="mb-8">
      <div className="px-4 sm:px-6 mb-3">
        <h2 className="font-display text-xl sm:text-2xl text-foreground tracking-wide">Channels & Apps</h2>
      </div>
      <div className="carousel-scroll px-4 sm:px-6">
        {CHANNELS.map(c => (
          <div
            key={c.name}
            className={`${c.bg} shrink-0 w-[160px] h-[72px] rounded-2xl border border-white/5 flex items-center justify-center shadow-lg hover:scale-[1.03] transition-transform cursor-pointer`}
            aria-label={c.name}
          >
            <span className={`${c.text} ${c.font} text-xl`}>{c.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
