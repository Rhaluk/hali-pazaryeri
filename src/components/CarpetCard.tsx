import { useState } from 'react'
import { Link } from 'react-router-dom'

interface Carpet {
  id: number
  image_url: string
}

interface CarpetCardProps {
  carpet: Carpet
  index: number
}

export default function CarpetCard({ carpet, index }: CarpetCardProps) {
  const [loaded, setLoaded] = useState(false)

  return (
    <Link
      to={`/carpet/${carpet.id}`}
      className="carpet-card group relative cursor-pointer overflow-hidden rounded-2xl bg-bg-card border border-border transition-all duration-300 hover:border-accent hover:shadow-[0_0_30px_rgba(99,102,241,0.15)] hover:-translate-y-1 block"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Image container */}
      <div className="relative aspect-[4/5] overflow-hidden">
        {/* Shimmer loader */}
        {!loaded && (
          <div className="absolute inset-0 animate-shimmer-bg" />
        )}

        <img
          src={carpet.image_url}
          alt={`Halı #${carpet.id}`}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-105 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Carpet number badge */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex items-center gap-1.5 rounded-full bg-black/50 px-2 py-1 sm:px-3 sm:py-1.5 text-[10px] sm:text-xs font-semibold text-white backdrop-blur-sm border border-white/10">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
          #{carpet.id}
        </div>

        {/* Hover CTA */}
        <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out">
          <div className="flex items-center justify-center gap-2 rounded-xl bg-accent/90 backdrop-blur-sm py-2 sm:py-2.5 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
              <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
            </svg>
            Detayları Gör
          </div>
        </div>
      </div>
    </Link>
  )
}
