import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

interface Offer {
  id: number
  hali_id: number
  price: number
  name: string
  company: string | null
  phone_number: string
  adres: string | null
  note: string | null
  created_at: string
  halilar: {
    id: number
    image_url: string
    status: string
  }
}

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'admin'

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState(false)
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)
  const [soldMap, setSoldMap] = useState<Record<number, boolean>>({})
  const [processingId, setProcessingId] = useState<number | null>(null)
  const [expandedNotes, setExpandedNotes] = useState<Record<number, boolean>>({})

  // Check session storage for existing auth
  useEffect(() => {
    const stored = sessionStorage.getItem('admin_auth')
    if (stored === 'true') {
      setAuthenticated(true)
    }
  }, [])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true)
      sessionStorage.setItem('admin_auth', 'true')
      setPasswordError(false)
    } else {
      setPasswordError(true)
    }
  }

  const fetchOffers = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('teklifler')
      .select('*, halilar(id, image_url, status)')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching offers:', error)
    } else {
      setOffers((data as unknown as Offer[]) || [])
      // Build sold map
      const map: Record<number, boolean> = {}
      for (const offer of (data || []) as unknown as Offer[]) {
        if (offer.halilar?.status === 'satıldı') {
          map[offer.hali_id] = true
        }
      }
      setSoldMap(map)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (authenticated) {
      fetchOffers()
    }
  }, [authenticated])

  const markAsSold = async (haliId: number) => {
    setProcessingId(haliId)

    const { error } = await supabase
      .from('halilar')
      .update({ status: 'satıldı' })
      .eq('id', haliId)

    if (error) {
      console.error('Error marking as sold:', error)
      alert('Hata oluştu. Lütfen tekrar deneyin.')
    } else {
      setSoldMap((prev) => ({ ...prev, [haliId]: true }))
    }

    setProcessingId(null)
  }

  const undoSold = async (haliId: number) => {
    setProcessingId(haliId)

    const { error } = await supabase
      .from('halilar')
      .update({ status: 'yayinda' })
      .eq('id', haliId)

    if (error) {
      console.error('Error undoing sold:', error)
      alert('Hata oluştu. Lütfen tekrar deneyin.')
    } else {
      setSoldMap((prev) => {
        const updated = { ...prev }
        delete updated[haliId]
        return updated
      })
    }

    setProcessingId(null)
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
    }).format(price)
  }

  // ===== Password Gate =====
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
        <div className="w-full max-w-sm animate-fade-in">
          <div className="rounded-2xl bg-bg-card border border-border p-8 shadow-2xl">
            {/* Lock icon */}
            <div className="flex justify-center mb-6">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gold/10 border border-gold/20">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gold" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
              </div>
            </div>

            <h1 className="text-xl font-bold text-text-primary text-center mb-1">Admin Paneli</h1>
            <p className="text-sm text-text-secondary text-center mb-6">Devam etmek için şifreyi girin</p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setPasswordError(false) }}
                  placeholder="Şifre"
                  autoFocus
                  className={`w-full rounded-xl bg-bg-secondary border px-4 py-3 text-text-primary placeholder-text-muted outline-none transition-colors focus:ring-1 ${
                    passwordError
                      ? 'border-danger focus:border-danger focus:ring-danger'
                      : 'border-border focus:border-border-focus focus:ring-border-focus'
                  }`}
                />
                {passwordError && (
                  <p className="mt-2 text-xs text-danger animate-fade-in">Yanlış şifre. Tekrar deneyin.</p>
                )}
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-gold py-3 text-sm font-bold text-black transition-all hover:bg-yellow-400 hover:shadow-[0_0_25px_rgba(245,158,11,0.3)] cursor-pointer"
              >
                Giriş Yap
              </button>
            </form>

            <div className="mt-6 text-center">
              <a
                href="#/"
                className="text-xs text-text-muted hover:text-text-secondary transition-colors"
              >
                ← Ana Sayfaya Dön
              </a>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ===== Main Admin Dashboard =====
  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Header */}
      <header className="sticky top-0 z-40 glass">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold/10 border border-gold/20">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gold" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h1 className="text-base font-bold text-text-primary tracking-tight">Admin Panel</h1>
                <p className="text-xs text-text-muted">Teklif Yönetimi</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-accent/10 border border-accent/20 px-3 py-1 text-xs font-medium text-accent">
                {offers.length} Teklif
              </span>
              <a
                href="#/"
                className="rounded-lg bg-bg-card border border-border px-3 py-1.5 text-xs font-medium text-text-secondary hover:text-text-primary hover:border-accent transition-colors"
              >
                ← Ana Sayfa
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-6xl px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
        <h2 className="text-xl sm:text-2xl font-extrabold text-text-primary mb-4 sm:mb-6 tracking-tight">
          Gelen Teklifler
        </h2>

        {/* Loading */}
        {loading && (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 rounded-2xl animate-shimmer-bg" />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && offers.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4 animate-fade-in">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-bg-card border border-border">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-text-primary">Henüz teklif yok</h3>
            <p className="text-sm text-text-secondary">Teklifler geldiğinde burada görünecek.</p>
          </div>
        )}

        {/* Offers list */}
        {!loading && offers.length > 0 && (
          <div className="space-y-3 sm:space-y-4">
            {offers.map((offer, index) => {
              const isSold = soldMap[offer.hali_id] || false

              return (
                <div
                  key={offer.id}
                  className={`carpet-card flex flex-col sm:flex-row gap-3 sm:gap-4 rounded-xl sm:rounded-2xl border p-3 sm:p-4 transition-all ${
                    isSold
                      ? 'bg-bg-card/50 border-border/50 opacity-60'
                      : 'bg-bg-card border-border hover:border-accent/40'
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Top row on mobile: image + key info side by side */}
                  <div className="relative h-20 w-20 sm:h-28 sm:w-28 flex-shrink-0 overflow-hidden rounded-lg sm:rounded-xl">
                    <img
                      src={offer.halilar?.image_url}
                      alt={`Halı #${offer.hali_id}`}
                      className="h-full w-full object-cover"
                    />
                    {isSold && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                        <span className="rounded-full bg-danger/20 border border-danger/40 px-2 py-0.5 text-[10px] sm:text-xs font-bold text-danger">
                          SATILDI
                        </span>
                      </div>
                    )}
                    <div className="absolute top-1 left-1 sm:top-1.5 sm:left-1.5 rounded-full bg-black/50 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-white backdrop-blur-sm">
                      #{offer.hali_id}
                    </div>
                  </div>

                  {/* Offer details */}
                  <div className="flex flex-1 flex-col justify-between gap-1.5 sm:gap-2 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-1 sm:gap-2">
                      <div className="space-y-0.5 sm:space-y-1 min-w-0">
                        <div className="text-lg sm:text-xl font-extrabold text-gold">
                          {formatPrice(offer.price)}
                        </div>
                        <div className="text-sm sm:text-base font-semibold text-text-primary truncate">
                          {offer.name} {offer.company && <span className="text-text-muted font-normal">({offer.company})</span>}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs sm:text-sm text-text-secondary">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                          </svg>
                          <a href={`tel:${offer.phone_number}`} className="hover:text-accent transition-colors">{offer.phone_number}</a>
                        </div>
                      </div>

                      <div className="text-[10px] sm:text-xs text-text-muted whitespace-nowrap">
                        {formatDate(offer.created_at)}
                      </div>
                    </div>

                    {(offer.adres || offer.note) && (
                      <div className="flex flex-col gap-1.5 sm:gap-2 bg-bg-secondary rounded-lg px-2.5 sm:px-3 py-2 border border-border/50">
                        {offer.adres && (
                          <div className="text-xs sm:text-sm text-text-secondary flex items-start gap-1.5 sm:gap-2">
                            <span className="mt-0.5 flex-shrink-0">📍</span>
                            <span className="break-words min-w-0">{offer.adres}</span>
                          </div>
                        )}
                        {offer.note && (
                          <div className="text-xs sm:text-sm text-text-secondary flex items-start gap-1.5 sm:gap-2">
                            <span className="mt-0.5 flex-shrink-0">💬</span>
                            <div className="min-w-0">
                              {offer.note.length > 100 ? (
                                <>
                                  <span className="break-words">
                                    {expandedNotes[offer.id] ? offer.note : offer.note.slice(0, 100) + '...'}
                                  </span>
                                  <button
                                    onClick={() => setExpandedNotes(prev => ({ ...prev, [offer.id]: !prev[offer.id] }))}
                                    className="ml-1 text-accent hover:text-accent-hover font-medium transition-colors cursor-pointer"
                                  >
                                    {expandedNotes[offer.id] ? 'Kısalt' : 'Devamı'}
                                  </button>
                                </>
                              ) : (
                                <span className="break-words">{offer.note}</span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-1">
                      {!isSold && (
                        <button
                          onClick={() => markAsSold(offer.hali_id)}
                          disabled={processingId === offer.hali_id}
                          className="flex items-center gap-1.5 rounded-lg bg-danger/10 border border-danger/20 px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger/20 hover:border-danger/40 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {processingId === offer.hali_id ? (
                            <>
                              <svg className="h-3 w-3 animate-spin" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                              </svg>
                              İşleniyor...
                            </>
                          ) : (
                            <>
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Satıldı Yap
                            </>
                          )}
                        </button>
                      )}
                      {isSold && (
                        <button
                          onClick={() => undoSold(offer.hali_id)}
                          disabled={processingId === offer.hali_id}
                          className="flex items-center gap-1.5 rounded-lg bg-accent/10 border border-accent/20 px-3 py-1.5 text-xs font-semibold text-accent hover:bg-accent/20 hover:border-accent/40 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {processingId === offer.hali_id ? (
                            <>
                              <svg className="h-3 w-3 animate-spin" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                              </svg>
                              İşleniyor...
                            </>
                          ) : (
                            <>
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                              </svg>
                              Geri Al
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
