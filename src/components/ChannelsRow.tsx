import { Link } from 'react-router-dom';
import { PROVIDER_LIST } from '@/pages/ProviderPage';

export default function ChannelsRow() {
  return (
    <section className="mb-8">
      <div className="px-4 sm:px-6 mb-3">
        <h2 className="font-display text-xl sm:text-2xl text-foreground tracking-wide">Channels & Apps</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Tap to browse everything on that service</p>
      </div>
      <div className="carousel-scroll px-4 sm:px-6">
        {PROVIDER_LIST.map(c => (
          <Link
            key={c.slug}
            to={`/provider/${c.slug}`}
            className={`${c.bg} shrink-0 w-[160px] h-[72px] rounded-2xl border border-white/5 flex items-center justify-center shadow-lg hover:scale-[1.04] hover:border-white/20 transition-all cursor-pointer`}
            aria-label={c.name}
          >
            <span className={`${c.text} ${c.font} text-xl`}>{c.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
