import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import CarpetCard from '../components/CarpetCard'

interface Carpet {
  id: number
  image_url: string
}

export default function HomePage() {
  const [carpets, setCarpets] = useState<Carpet[]>([])
  const [loading, setLoading] = useState(true)

  const fetchCarpets = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('halilar')
      .select('id, image_url')
      .eq('status', 'yayinda')
      .order('id', { ascending: true })

    if (error) {
      console.error('Error fetching carpets:', error)
    } else {
      setCarpets(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchCarpets()
  }, [])

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Header */}
      <header className="sticky top-0 z-40 glass">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <div className="flex h-14 sm:h-16 items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-accent/10 border border-accent/20">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5 text-accent" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838l-2.727 1.17 1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-bold text-text-primary tracking-tight">Halı Pazaryeri</h1>
                <p className="text-[10px] sm:text-xs text-text-muted">B2B Toptan Halı</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full bg-success/10 border border-success/20 px-2 sm:px-3 py-1 text-[10px] sm:text-xs font-medium text-success">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                {carpets.length} Halı
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-5 sm:py-8">
        {/* Hero section */}
        <div className="mb-6 sm:mb-10 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-text-primary mb-2 sm:mb-3 tracking-tight">
            Koleksiyonumuzu
            <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent"> Keşfedin</span>
          </h2>
          <p className="text-text-secondary max-w-xl mx-auto text-xs sm:text-sm lg:text-base px-4">
            Özel halı koleksiyonumuza göz atın ve beğendiğiniz ürünlere teklif verin.
          </p>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] rounded-2xl animate-shimmer-bg" />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && carpets.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 sm:py-24 gap-4 animate-fade-in">
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-bg-card border border-border">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 sm:h-10 sm:w-10 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-text-primary">Şu an ürün bulunmuyor</h3>
            <p className="text-xs sm:text-sm text-text-secondary">Koleksiyon yakında güncellenecek.</p>
          </div>
        )}

        {/* Carpet grid */}
        {!loading && carpets.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
            {carpets.map((carpet, index) => (
              <CarpetCard
                key={carpet.id}
                carpet={carpet}
                index={index}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 sm:mt-16 border-t border-border py-6 sm:py-8">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <p className="text-center text-[10px] sm:text-xs text-text-muted">
            © {new Date().getFullYear()} Halı Pazaryeri — Tüm hakları saklıdır.
          </p>
        </div>
      </footer>
    </div>
  )
}
