import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import OfferModal from '../components/OfferModal'

interface CarpetImage {
  id: number
  image_url: string
}

interface Carpet {
  id: number
  image_url: string
  status: string
}

export default function CarpetDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [carpet, setCarpet] = useState<Carpet | null>(null)
  const [images, setImages] = useState<CarpetImage[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [showOfferModal, setShowOfferModal] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [settingCover, setSettingCover] = useState<number | null>(null)
  const isAdmin = sessionStorage.getItem('admin_auth') === 'true'

  const setCoverImage = async (imageUrl: string, imageId: number) => {
    if (!carpet) return
    setSettingCover(imageId)

    const { error } = await supabase
      .from('halilar')
      .update({ image_url: imageUrl })
      .eq('id', carpet.id)

    if (error) {
      console.error('Error setting cover:', error)
      alert('Kapak fotoğrafı değiştirilemedi.')
    } else {
      setCarpet({ ...carpet, image_url: imageUrl })
    }

    setSettingCover(null)
  }

  const [error, setError] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return
      setLoading(true)
      setError(false)

      try {
        // Fetch carpet info
        const { data: carpetData, error: carpetError } = await supabase
          .from('halilar')
          .select('*')
          .eq('id', Number(id))
          .single()

        if (carpetError || !carpetData) {
          console.error('Carpet not found:', carpetError)
          setError(true)
          setLoading(false)
          return
        }

        setCarpet(carpetData)

        // Fetch all images for this carpet
        const { data: imagesData, error: imagesError } = await supabase
          .from('hali_resimleri')
          .select('*')
          .eq('hali_id', Number(id))
          .order('id', { ascending: true })

        if (imagesError) {
          console.error('Error fetching images:', imagesError)
        }

        // If we have images in hali_resimleri, use them; otherwise fall back to the main image
        if (imagesData && imagesData.length > 0) {
          setImages(imagesData)
        } else {
          setImages([{ id: 0, image_url: carpetData.image_url }])
        }
      } catch (err) {
        console.error('Fetch error:', err)
        setError(true)
      }

      setLoading(false)
    }

    fetchData()
  }, [id])

  // Lock body scroll when fullscreen is open
  useEffect(() => {
    if (fullscreen || showOfferModal) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [fullscreen, showOfferModal])

  // Keyboard navigation for gallery
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        setSelectedImage((prev) => (prev > 0 ? prev - 1 : images.length - 1))
      } else if (e.key === 'ArrowRight') {
        setSelectedImage((prev) => (prev < images.length - 1 ? prev + 1 : 0))
      } else if (e.key === 'Escape') {
        setFullscreen(false)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [images.length])

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-primary">
        <div className="mx-auto max-w-5xl px-4 py-8">
          <div className="h-8 w-32 rounded-lg animate-shimmer-bg mb-6" />
          <div className="aspect-[4/3] sm:aspect-[16/10] rounded-2xl animate-shimmer-bg mb-4" />
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 w-16 sm:h-20 sm:w-20 rounded-lg animate-shimmer-bg" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
        <div className="text-center animate-fade-in">
          <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-2xl bg-danger/10 border border-danger/30 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-text-primary mb-2">Halı bulunamadı</h3>
          <p className="text-sm text-text-secondary mb-6">Bu halı mevcut değil veya bir hata oluştu.</p>
          <a href="#/" className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors">
            ← Ana Sayfaya Dön
          </a>
        </div>
      </div>
    )
  }

  if (!carpet) return null

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Header */}
      <header className="sticky top-0 z-40 glass">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex h-14 sm:h-16 items-center justify-between">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
              </svg>
              <span className="hidden sm:inline">Koleksiyona Dön</span>
              <span className="sm:hidden">Geri</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="rounded-full bg-accent/10 border border-accent/20 px-3 py-1 text-xs font-semibold text-accent">
                Halı #{carpet.id}
              </span>
              <span className="rounded-full bg-bg-card border border-border px-2 py-1 text-[10px] sm:text-xs text-text-muted">
                {images.length} Fotoğraf
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-4 sm:py-8">
        {/* Main image */}
        <div
          className="relative aspect-[4/3] sm:aspect-[16/10] rounded-2xl overflow-hidden bg-bg-card border border-border mb-3 sm:mb-4 cursor-zoom-in group"
          onClick={() => setFullscreen(true)}
        >
          <img
            src={images[selectedImage]?.image_url}
            alt={`Halı #${carpet.id} — Fotoğraf ${selectedImage + 1}`}
            className="h-full w-full object-contain bg-black/20 transition-transform duration-300"
          />

          {/* Image counter */}
          <div className="absolute top-3 right-3 rounded-full bg-black/50 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm border border-white/10">
            {selectedImage + 1} / {images.length}
          </div>

          {/* Zoom hint */}
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1.5 text-[10px] sm:text-xs text-white/70 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M5 8a1 1 0 011-1h1V6a1 1 0 012 0v1h1a1 1 0 110 2H9v1a1 1 0 11-2 0V9H6a1 1 0 01-1-1z" />
              <path fillRule="evenodd" d="M2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8zm6-4a4 4 0 100 8 4 4 0 000-8z" clipRule="evenodd" />
            </svg>
            Büyüt
          </div>

          {/* Nav arrows (desktop) */}
          {images.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); setSelectedImage((prev) => (prev > 0 ? prev - 1 : images.length - 1)) }}
                className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm border border-white/10 hover:bg-black/60 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setSelectedImage((prev) => (prev < images.length - 1 ? prev + 1 : 0)) }}
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm border border-white/10 hover:bg-black/60 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </button>
            </>
          )}
        </div>

        {/* Thumbnail strip */}
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-thin">
            {images.map((img, idx) => {
              const isCover = carpet && img.image_url === carpet.image_url
              return (
                <div key={img.id} className="relative flex-shrink-0 group/thumb">
                  <button
                    onClick={() => setSelectedImage(idx)}
                    className={`relative h-16 w-16 sm:h-20 sm:w-20 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      idx === selectedImage
                        ? 'border-accent shadow-[0_0_12px_rgba(99,102,241,0.3)]'
                        : 'border-border hover:border-text-muted opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.image_url}
                      alt={`Thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {/* Current cover indicator */}
                    {isCover && (
                      <div className="absolute top-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-black">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-2.5 w-2.5" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </div>
                    )}
                  </button>
                  {/* Admin: Set as cover button */}
                  {isAdmin && !isCover && (
                    <button
                      onClick={(e) => { e.stopPropagation(); setCoverImage(img.image_url, img.id) }}
                      disabled={settingCover === img.id}
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 z-10 rounded-full bg-gold px-2 py-0.5 text-[9px] font-bold text-black opacity-0 group-hover/thumb:opacity-100 transition-opacity cursor-pointer whitespace-nowrap shadow-lg hover:bg-yellow-400 disabled:opacity-50"
                    >
                      {settingCover === img.id ? '...' : '★ Kapak'}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Mobile swipe hint */}
        {images.length > 1 && (
          <div className="flex sm:hidden items-center justify-center gap-2 mb-4 text-xs text-text-muted">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
            </svg>
            Kaydırarak diğer fotoğrafları görebilirsiniz
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </div>
        )}

        {/* Offer CTA */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl bg-bg-card border border-border">
          <div className="flex-1">
            <h2 className="text-lg sm:text-xl font-bold text-text-primary mb-1">Halı #{carpet.id}</h2>
            <p className="text-xs sm:text-sm text-text-secondary">
              Bu halı için fiyat teklifi verebilirsiniz. {images.length} adet fotoğraf mevcut.
            </p>
          </div>
          <button
            onClick={() => setShowOfferModal(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-accent py-3 sm:py-3.5 px-6 sm:px-8 text-sm font-bold text-white transition-all hover:bg-accent-hover hover:shadow-[0_0_25px_rgba(99,102,241,0.3)] cursor-pointer whitespace-nowrap"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
            </svg>
            Teklif Ver
          </button>
        </div>
      </main>

      {/* Fullscreen viewer */}
      {fullscreen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95"
          onClick={() => setFullscreen(false)}
        >
          <button
            onClick={() => setFullscreen(false)}
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer z-10"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>

          <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-white">
            {selectedImage + 1} / {images.length}
          </div>

          <img
            src={images[selectedImage]?.image_url}
            alt={`Halı #${carpet.id}`}
            className="max-h-[85vh] max-w-[95vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />

          {images.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); setSelectedImage((prev) => (prev > 0 ? prev - 1 : images.length - 1)) }}
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 sm:h-6 sm:w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setSelectedImage((prev) => (prev < images.length - 1 ? prev + 1 : 0)) }}
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 sm:h-6 sm:w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </button>
            </>
          )}
        </div>
      )}

      {/* Offer Modal */}
      {showOfferModal && carpet && (
        <OfferModal
          carpet={carpet}
          onClose={() => setShowOfferModal(false)}
          onSuccess={() => {}}
        />
      )}
    </div>
  )
}
