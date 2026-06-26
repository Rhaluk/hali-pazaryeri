import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

interface Carpet {
  id: number
  image_url: string
}

interface OfferModalProps {
  carpet: Carpet
  onClose: () => void
  onSuccess: () => void
}

export default function OfferModal({ carpet, onClose, onSuccess }: OfferModalProps) {
  const [price, setPrice] = useState('')
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!name || name.trim().length < 2) {
      setError('Lütfen adınızı ve soyadınızı girin.')
      return
    }
    if (!price || Number(price) <= 0) {
      setError('Lütfen geçerli bir fiyat girin.')
      return
    }
    if (!phone || phone.trim().length < 10) {
      setError('Lütfen geçerli bir telefon numarası girin.')
      return
    }
    if (!address || address.trim().length < 5) {
      setError('Lütfen geçerli bir adres girin.')
      return
    }

    setSubmitting(true)

    const { error: insertError } = await supabase.from('teklifler').insert({
      hali_id: carpet.id,
      price: Number(price),
      name: name.trim(),
      company: company.trim() || null,
      phone_number: phone.trim(),
      adres: address.trim() || null,
      note: note.trim() || null,
    })

    setSubmitting(false)

    if (insertError) {
      setError('Teklif gönderilemedi. Lütfen tekrar deneyin.')
      console.error(insertError)
      return
    }

    setSuccess(true)
    setTimeout(() => {
      onSuccess()
      onClose()
    }, 1800)
  }

  return (
    <div
      className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="animate-slide-up w-full max-w-lg rounded-2xl bg-bg-modal border border-border shadow-2xl overflow-hidden">
        {/* Header with image */}
        <div className="relative h-56 overflow-hidden">
          <img
            src={carpet.image_url}
            alt={`Halı #${carpet.id}`}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg-modal via-bg-modal/40 to-transparent" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm border border-white/10 hover:bg-black/60 transition-colors cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>

          {/* Carpet badge */}
          <div className="absolute bottom-4 left-5 flex items-center gap-2">
            <span className="rounded-full bg-accent/20 border border-accent/40 px-3 py-1 text-sm font-semibold text-accent-hover">
              Halı #{carpet.id}
            </span>
          </div>
        </div>

        {/* Form */}
        <div className="p-5 pt-3">
          {success ? (
            <div className="flex flex-col items-center py-8 gap-3 animate-fade-in">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10 border border-success/30">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-success" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-text-primary">Teklifiniz Alındı!</h3>
              <p className="text-sm text-text-secondary">En kısa sürede sizinle iletişime geçeceğiz.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-lg font-bold text-text-primary">Teklif Ver</h2>

              {error && (
                <div className="rounded-lg bg-danger/10 border border-danger/30 px-4 py-2.5 text-sm text-danger animate-fade-in">
                  {error}
                </div>
              )}

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">
                  Ad Soyad <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Adınız Soyadınız"
                  className="w-full rounded-xl bg-bg-secondary border border-border px-4 py-3 text-text-primary placeholder-text-muted outline-none transition-colors focus:border-border-focus focus:ring-1 focus:ring-border-focus"
                />
              </div>

              {/* Company & Phone Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Company */}
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">
                    Firma Adı <span className="text-text-muted">(isteğe bağlı)</span>
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Firmanızın Adı"
                    className="w-full rounded-xl bg-bg-secondary border border-border px-4 py-3 text-text-primary placeholder-text-muted outline-none transition-colors focus:border-border-focus focus:ring-1 focus:ring-border-focus"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">
                    Telefon <span className="text-danger">*</span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="05XX XXX XX XX"
                    className="w-full rounded-xl bg-bg-secondary border border-border px-4 py-3 text-text-primary placeholder-text-muted outline-none transition-colors focus:border-border-focus focus:ring-1 focus:ring-border-focus"
                  />
                </div>
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">
                  Teklif Fiyatı (₺) <span className="text-danger">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-xl bg-bg-secondary border border-border px-4 py-3 pr-12 text-text-primary placeholder-text-muted outline-none transition-colors focus:border-border-focus focus:ring-1 focus:ring-border-focus"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-text-muted">₺</span>
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">
                  Adres / Şehir <span className="text-danger">*</span>
                </label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Teslimat için adres veya şehir bilgisi..."
                  rows={2}
                  className="w-full rounded-xl bg-bg-secondary border border-border px-4 py-3 text-text-primary placeholder-text-muted outline-none transition-colors focus:border-border-focus focus:ring-1 focus:ring-border-focus resize-none"
                />
              </div>

              {/* Note */}
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">
                  Not <span className="text-text-muted">(isteğe bağlı)</span>
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Eklemek istediğiniz bir not varsa..."
                  rows={3}
                  className="w-full rounded-xl bg-bg-secondary border border-border px-4 py-3 text-text-primary placeholder-text-muted outline-none transition-colors focus:border-border-focus focus:ring-1 focus:ring-border-focus resize-none"
                />
              </div>

              {/* Submit */}
              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-accent py-3.5 text-sm font-bold text-white transition-all hover:bg-accent-hover hover:shadow-[0_0_25px_rgba(99,102,241,0.3)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Gönderiliyor...
                    </span>
                  ) : (
                    'Teklifi Gönder'
                  )}
                </button>
                <p className="text-xs text-text-muted text-center">
                  Teklifinizi inceledikten sonra size en kısa sürede dönüş yapacağız.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
