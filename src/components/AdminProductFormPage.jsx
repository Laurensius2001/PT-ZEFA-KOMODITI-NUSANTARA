import { useRef, useState } from 'react'
import { ADMIN_I18N } from '../data/adminI18n'
import { resolveProductImage } from '../data/productAssets'
import { translateAdminProductFields } from '../lib/apiClient'
import CustomSelect from './CustomSelect'

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024 // 2 MB
const MAX_IMAGE_DIMENSION = 1024

const TRANSLATABLE_FIELD_MAP = [
  { apiKey: 'category', idKey: 'categoryId', enKey: 'categoryEn' },
  { apiKey: 'summary', idKey: 'summaryId', enKey: 'summaryEn' },
  { apiKey: 'details', idKey: 'detailsId', enKey: 'detailsEn' },
  { apiKey: 'specForm', idKey: 'specFormId', enKey: 'specFormEn' },
  { apiKey: 'specApplication', idKey: 'specApplicationId', enKey: 'specApplicationEn' },
  { apiKey: 'specHandling', idKey: 'specHandlingId', enKey: 'specHandlingEn' },
]

function formatFileSize(bytes) {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function optimizeImageToWebP(file, copy) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()

    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      if (img.naturalWidth < 200 || img.naturalHeight < 200) {
        reject(new Error(copy.errSmallResolution(img.naturalWidth, img.naturalHeight)))
        return
      }

      const scale = Math.min(
        1,
        MAX_IMAGE_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight),
      )
      const targetWidth = Math.max(1, Math.round(img.naturalWidth * scale))
      const targetHeight = Math.max(1, Math.round(img.naturalHeight * scale))

      const canvas = document.createElement('canvas')
      canvas.width = targetWidth
      canvas.height = targetHeight
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error(copy.errCanvas))
        return
      }
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight)

      const dataUrl = canvas.toDataURL('image/webp', 0.82)
      const approxBytes = Math.round(((dataUrl.length - dataUrl.indexOf(',') - 1) * 3) / 4)

      resolve({
        dataUrl,
        width: targetWidth,
        height: targetHeight,
        originalBytes: file.size,
        optimizedBytes: approxBytes,
      })
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error(copy.errUnreadable))
    }

    img.src = objectUrl
  })
}

function createInitialForm(product) {
  if (product) {
    return {
      name: product.name || '',
      shortName: product.shortName || '',
      categoryEn: product.categoryEn || '',
      categoryId: product.categoryId || '',
      summaryEn: product.summaryEn || '',
      summaryId: product.summaryId || '',
      detailsEn: product.detailsEn || '',
      detailsId: product.detailsId || '',
      specFormEn: product.specFormEn || '',
      specFormId: product.specFormId || '',
      specApplicationEn: product.specApplicationEn || '',
      specApplicationId: product.specApplicationId || '',
      specHandlingEn: product.specHandlingEn || '',
      specHandlingId: product.specHandlingId || '',
      image: product.image || '',
      imageMode: product.imageMode || 'contain',
      active: typeof product.active === 'boolean' ? product.active : true,
    }
  }
  return {
    name: '',
    shortName: '',
    categoryEn: '',
    categoryId: '',
    summaryEn: '',
    summaryId: '',
    detailsEn: '',
    detailsId: '',
    specFormEn: '',
    specFormId: '',
    specApplicationEn: '',
    specApplicationId: '',
    specHandlingEn: '',
    specHandlingId: '',
    image: '',
    imageMode: 'contain',
    active: true,
  }
}

function createInitialIdSnapshot(product) {
  if (!product) return {}
  return {
    category: String(product.categoryId || '').trim(),
    summary: String(product.summaryId || '').trim(),
    details: String(product.detailsId || '').trim(),
    specForm: String(product.specFormId || '').trim(),
    specApplication: String(product.specApplicationId || '').trim(),
    specHandling: String(product.specHandlingId || '').trim(),
  }
}

function AdminProductFormPage({
  lang = 'en',
  product,
  isSaving = false,
  onCancel,
  onSave,
  onNotify,
}) {
  const copy = (ADMIN_I18N[lang] || ADMIN_I18N.en).productForm
  const isEditing = Boolean(product)
  const fileInputRef = useRef(null)
  const enManualEditRef = useRef(new Set())
  const lastTranslatedIdRef = useRef(createInitialIdSnapshot(product))
  const [form, setForm] = useState(() => createInitialForm(product))
  const [contentLang, setContentLang] = useState('id')
  const [uploadMeta, setUploadMeta] = useState(null)
  const [photoError, setPhotoError] = useState('')
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false)
  const [isTranslating, setIsTranslating] = useState(false)
  const [isAutoTranslatingOnSave, setIsAutoTranslatingOnSave] = useState(false)
  const [wasAutoTranslated, setWasAutoTranslated] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const imageModeOptions = [
    { value: 'contain', label: copy.frameContain },
    { value: 'cover', label: copy.frameCover },
  ]

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const updateEnField = (apiKey, field, value) => {
    enManualEditRef.current.add(apiKey)
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const collectFieldsToTranslate = (currentForm, { forceAll = false } = {}) => {
    const fields = {}
    for (const { apiKey, idKey, enKey } of TRANSLATABLE_FIELD_MAP) {
      const idVal = String(currentForm[idKey] || '').trim()
      const enVal = String(currentForm[enKey] || '').trim()
      if (!idVal) continue
      if (forceAll) {
        fields[apiKey] = idVal
        continue
      }
      const needsInitialFill = !enVal
      const needsSyncFromChangedId =
        !enManualEditRef.current.has(apiKey) && lastTranslatedIdRef.current[apiKey] !== idVal
      if (needsInitialFill || needsSyncFromChangedId) {
        fields[apiKey] = idVal
      }
    }
    return fields
  }

  const applyTranslationsToForm = (baseForm, sourceFields, translations, clearManualFlags) => {
    const next = { ...baseForm }
    for (const { apiKey, enKey } of TRANSLATABLE_FIELD_MAP) {
      if (translations?.[apiKey]) {
        next[enKey] = translations[apiKey]
        lastTranslatedIdRef.current[apiKey] = sourceFields[apiKey]
        if (clearManualFlags) {
          enManualEditRef.current.delete(apiKey)
        }
      }
    }
    return next
  }

  const runTranslation = async (
    fieldsToTranslate,
    { switchToEn = false, clearManualFlags = false, notifySuccess = true } = {},
  ) => {
    if (Object.keys(fieldsToTranslate).length === 0 || isTranslating) return
    setIsTranslating(true)
    setErrorMsg('')
    if (switchToEn) setContentLang('en')
    try {
      const result = await translateAdminProductFields({
        name: form.name.trim(),
        fields: fieldsToTranslate,
      })
      const translations = result?.translations || {}
      setForm((prev) =>
        applyTranslationsToForm(prev, fieldsToTranslate, translations, clearManualFlags),
      )
      setWasAutoTranslated(true)
      if (notifySuccess) {
        onNotify?.(copy.toastTranslated, 'success')
      }
    } catch {
      onNotify?.(copy.errTranslateFailed, 'error')
    } finally {
      setIsTranslating(false)
    }
  }

  const handleSwitchContentLang = (nextLang) => {
    setContentLang(nextLang)
    if (nextLang === 'en') {
      const pendingFields = collectFieldsToTranslate(form, { forceAll: false })
      if (Object.keys(pendingFields).length > 0) {
        runTranslation(pendingFields, { notifySuccess: false })
      }
    }
  }

  const handleManualTranslate = () => {
    const allIdFields = collectFieldsToTranslate(form, { forceAll: true })
    if (Object.keys(allIdFields).length === 0) {
      onNotify?.(copy.errNoIndonesianCopy, 'error')
      return
    }
    runTranslation(allIdFields, {
      switchToEn: true,
      clearManualFlags: true,
      notifySuccess: true,
    })
  }

  const processFile = async (file) => {
    if (!file) return
    setPhotoError('')
    setErrorMsg('')

    const allowedTypes = ['image/webp', 'image/png', 'image/jpeg']
    if (!allowedTypes.includes(file.type)) {
      setPhotoError(copy.errInvalidFormat)
      return
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setPhotoError(copy.errFileTooLarge(formatFileSize(file.size)))
      return
    }

    setIsProcessingPhoto(true)
    try {
      const optimized = await optimizeImageToWebP(file, copy)
      setForm((prev) => ({ ...prev, image: optimized.dataUrl }))
      setUploadMeta({
        name: file.name,
        originalLabel: formatFileSize(optimized.originalBytes),
        optimizedLabel: formatFileSize(optimized.optimizedBytes),
        dimensions: `${optimized.width}×${optimized.height} px`,
      })
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : copy.errProcessGeneric)
    } finally {
      setIsProcessingPhoto(false)
    }
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    processFile(file)
    event.target.value = ''
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragOver(false)
    const file = event.dataTransfer.files?.[0]
    processFile(file)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSaving || isAutoTranslatingOnSave || isTranslating) return
    if (!form.name.trim()) {
      setErrorMsg(copy.errNameRequired)
      return
    }
    if (!form.categoryId.trim() && !form.categoryEn.trim()) {
      setErrorMsg(copy.errCategoryRequired)
      return
    }

    let resolvedForm = form
    const pendingFields = collectFieldsToTranslate(form, { forceAll: false })
    if (Object.keys(pendingFields).length > 0) {
      setIsAutoTranslatingOnSave(true)
      try {
        const result = await translateAdminProductFields({
          name: form.name.trim(),
          fields: pendingFields,
        })
        resolvedForm = applyTranslationsToForm(
          form,
          pendingFields,
          result?.translations || {},
          false,
        )
        setForm(resolvedForm)
      } catch {
        // Proceed gracefully with fallback copy if translation service is momentarily unreachable
      } finally {
        setIsAutoTranslatingOnSave(false)
      }
    }

    const sanitized = {
      ...resolvedForm,
      id:
        product?.id ||
        `${resolvedForm.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')}-${Date.now().toString(36).slice(-4)}`,
      name: resolvedForm.name.trim(),
      shortName: (resolvedForm.shortName || resolvedForm.name).trim(),
      categoryId: (resolvedForm.categoryId || resolvedForm.categoryEn).trim(),
      categoryEn: (resolvedForm.categoryEn || resolvedForm.categoryId).trim(),
      summaryId: (resolvedForm.summaryId || resolvedForm.summaryEn).trim(),
      summaryEn: (resolvedForm.summaryEn || resolvedForm.summaryId).trim(),
      detailsId: (resolvedForm.detailsId || resolvedForm.detailsEn).trim(),
      detailsEn: (resolvedForm.detailsEn || resolvedForm.detailsId).trim(),
      specFormId: (resolvedForm.specFormId || resolvedForm.specFormEn).trim(),
      specFormEn: (resolvedForm.specFormEn || resolvedForm.specFormId).trim(),
      specApplicationId: (
        resolvedForm.specApplicationId || resolvedForm.specApplicationEn
      ).trim(),
      specApplicationEn: (
        resolvedForm.specApplicationEn || resolvedForm.specApplicationId
      ).trim(),
      specHandlingId: (resolvedForm.specHandlingId || resolvedForm.specHandlingEn).trim(),
      specHandlingEn: (resolvedForm.specHandlingEn || resolvedForm.specHandlingId).trim(),
      updatedAt: copy.justNow,
    }

    onSave?.(sanitized, isEditing)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Page Subheader */}
      <div>
        <p className="text-[10px] font-medium tracking-[0.2em] text-gold-antique uppercase">
          {isEditing ? copy.editEyebrow : copy.createEyebrow}
        </p>
        <h2 className="font-serif text-2xl font-medium text-gold-champagne sm:text-[1.75rem]">
          {isEditing ? product.shortName || product.name : copy.createTitle}
        </h2>
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="zefa-admin-alert-error rounded-xl px-4 py-3 text-xs leading-relaxed"
        >
          {errorMsg}
        </div>
      ) : null}

      {/* Main 2-Column Editorial Form Layout */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        {/* Left Column (Sticky on Desktop): Photo Upload & Visibility */}
        <div className="space-y-6 xl:sticky xl:top-2 xl:col-span-4">
          <section className="zefa-admin-panel rounded-2xl p-6">
            <label className="block text-[11px] font-medium tracking-[0.16em] text-gold-antique uppercase">
              {copy.photoLabel}
            </label>

            <div
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragOver(true)
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`zefa-admin-dropzone mt-3 flex h-64 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl p-4 text-center transition-colors ${
                isDragOver ? 'zefa-admin-dropzone--active' : ''
              } ${photoError ? 'border-red-400/70' : ''}`}
            >
              {isProcessingPhoto ? (
                <p className="text-xs font-medium text-gold-light">{copy.optimizingPhoto}</p>
              ) : form.image ? (
                <img
                  src={resolveProductImage(form.image)}
                  alt={form.name || copy.photoLabel}
                  className={
                    form.imageMode === 'cover'
                      ? 'h-full w-full rounded-lg object-cover'
                      : 'max-h-full max-w-full object-contain'
                  }
                />
              ) : (
                <div className="space-y-2.5 px-3">
                  <svg
                    className="mx-auto h-9 w-9 text-gold-light/80"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 16V7m0 0-3.5 3.5M12 7l3.5 3.5M4.5 16.5v1A2.5 2.5 0 0 0 7 20h10a2.5 2.5 0 0 0 2.5-2.5v-1"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <p className="text-xs font-medium text-cream">{copy.dropHint}</p>
                  <p className="text-[11px] text-sand/70">{copy.dropSpec}</p>
                </div>
              )}
            </div>

            {photoError ? (
              <div
                role="alert"
                className="zefa-admin-alert-error mt-3 rounded-xl px-3.5 py-2.5 text-[11.5px] leading-relaxed"
              >
                {photoError}
              </div>
            ) : null}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/webp,image/png,image/jpeg"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer font-medium text-gold-light underline underline-offset-4 hover:text-gold-champagne"
                >
                  {form.image ? copy.replacePhoto : copy.choosePhoto}
                </button>
                <span className="text-[11px] text-sand/70">{copy.photoLimitBadge}</span>
              </div>

              {uploadMeta ? (
                <div className="zefa-admin-subpanel rounded-xl px-3.5 py-2 text-[11px] text-sand/85">
                  <p className="truncate font-medium text-cream">{uploadMeta.name}</p>
                  <p className="mt-0.5 text-gold-light">
                    {uploadMeta.originalLabel} &rarr; {uploadMeta.optimizedLabel} (WebP &bull;{' '}
                    {uploadMeta.dimensions})
                  </p>
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="prod-image-mode"
                  className="block text-[10.5px] font-medium tracking-[0.14em] text-gold-antique uppercase"
                >
                  {copy.frameModeLabel}
                </label>
                <CustomSelect
                  id="prod-image-mode"
                  variant="admin"
                  value={form.imageMode}
                  options={imageModeOptions}
                  onChange={(nextVal) => updateField('imageMode', nextVal)}
                  className="mt-1.5"
                />
                <p className="mt-1.5 text-[11px] leading-relaxed text-sand/70">
                  {copy.frameHelperPrefix}
                  <strong className="font-medium text-cream">{copy.frameHelperContain}</strong>
                  {copy.frameHelperMid}
                  <strong className="font-medium text-cream">{copy.frameHelperCover}</strong>
                  {copy.frameHelperSuffix}
                </p>
              </div>
            </div>
          </section>

          <section className="zefa-admin-panel rounded-2xl p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-cream">{copy.publishTitle}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-sand/70">
                  {copy.publishDesc}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={form.active}
                onClick={() => updateField('active', !form.active)}
                className={`zefa-admin-switch shrink-0 ${form.active ? 'zefa-admin-switch--on' : ''}`}
              >
                <span className="zefa-admin-switch-thumb" />
              </button>
            </div>
          </section>
        </div>

        {/* Right Column: Core Details & Bilingual Content */}
        <div className="space-y-6 xl:col-span-8">
          {/* Identity Card */}
          <section className="zefa-admin-panel space-y-5 rounded-2xl p-6 sm:p-7">
            <div>
              <h3 className="font-serif text-xl font-medium text-gold-champagne">
                {copy.identityTitle}
              </h3>
              <p className="mt-0.5 text-xs text-sand/75">{copy.identityLead}</p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="prod-name"
                  className="block text-[11px] font-medium tracking-[0.16em] text-gold-antique uppercase"
                >
                  {copy.fullNameLabel}
                </label>
                <input
                  id="prod-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder={copy.fullNamePlaceholder}
                  className="zefa-admin-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="prod-short-name"
                  className="block text-[11px] font-medium tracking-[0.16em] text-gold-antique uppercase"
                >
                  {copy.shortNameLabel}
                </label>
                <input
                  id="prod-short-name"
                  type="text"
                  value={form.shortName}
                  onChange={(e) => updateField('shortName', e.target.value)}
                  placeholder={copy.shortNamePlaceholder}
                  className="zefa-admin-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Bilingual Content & Specs Card */}
          <section className="zefa-admin-panel space-y-5 rounded-2xl p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-xl font-medium text-gold-champagne">
                  {copy.bilingualTitle}
                </h3>
                <p className="mt-0.5 text-xs text-sand/75">{copy.bilingualLead}</p>
              </div>

              <div className="flex w-full flex-col-reverse items-start gap-2.5 sm:w-auto sm:flex-row sm:items-center">
                <button
                  type="button"
                  disabled={isTranslating || isSaving || isAutoTranslatingOnSave}
                  onClick={handleManualTranslate}
                  className="zefa-admin-ghost-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-medium text-gold-light transition-colors hover:border-gold-primary/50 hover:text-gold-champagne disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isTranslating ? (
                    <span className="zefa-btn-spinner" aria-hidden="true" />
                  ) : (
                    <svg
                      className="h-3.5 w-3.5 shrink-0"
                      viewBox="0 0 20 20"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3.5 5.5h8M7.5 3.5v2M5.2 5.5c.6 2.8 2.2 5 4.8 6.5M9.8 5.5c-.6 2.4-2.1 4.6-4.6 6.2M11.5 16.5l2.7-7 2.8 7M12.4 14.3h3.7"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                  <span>{isTranslating ? copy.translatingBtn : copy.autoTranslateBtn}</span>
                </button>

                <div className="zefa-admin-segmented inline-flex rounded-full p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => handleSwitchContentLang('id')}
                    className={`cursor-pointer rounded-full px-4 py-1.5 font-medium transition-colors ${
                      contentLang === 'id' ? 'zefa-admin-segmented-active' : 'text-sand/80'
                    }`}
                  >
                    {copy.tabId}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchContentLang('en')}
                    className={`cursor-pointer rounded-full px-4 py-1.5 font-medium transition-colors ${
                      contentLang === 'en' ? 'zefa-admin-segmented-active' : 'text-sand/80'
                    }`}
                  >
                    {copy.tabEn}
                  </button>
                </div>
              </div>
            </div>

            {contentLang === 'id' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-medium tracking-[0.14em] text-gold-antique uppercase">
                    {copy.categoryId}
                  </label>
                  <input
                    type="text"
                    value={form.categoryId}
                    onChange={(e) => updateField('categoryId', e.target.value)}
                    placeholder="Contoh: Bahan Baku Pakan Ternak"
                    className="zefa-admin-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium tracking-[0.14em] text-gold-antique uppercase">
                    {copy.summaryId}
                  </label>
                  <textarea
                    rows="3"
                    value={form.summaryId}
                    onChange={(e) => updateField('summaryId', e.target.value)}
                    placeholder="Deskripsi singkat produk untuk katalog utama..."
                    className="zefa-admin-input mt-1.5 w-full resize-none rounded-xl px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium tracking-[0.14em] text-gold-antique uppercase">
                    {copy.detailsId}
                  </label>
                  <textarea
                    rows="3"
                    value={form.detailsId}
                    onChange={(e) => updateField('detailsId', e.target.value)}
                    placeholder="Informasi penyortiran, kualitas, dan pengemasan..."
                    className="zefa-admin-input mt-1.5 w-full resize-none rounded-xl px-4 py-3 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-3">
                  <div>
                    <label className="block text-[10.5px] font-medium tracking-[0.12em] text-gold-antique uppercase">
                      {copy.formId}
                    </label>
                    <input
                      type="text"
                      value={form.specFormId}
                      onChange={(e) => updateField('specFormId', e.target.value)}
                      placeholder="Butiran cokelat kasar"
                      className="zefa-admin-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-medium tracking-[0.12em] text-gold-antique uppercase">
                      {copy.applicationId}
                    </label>
                    <input
                      type="text"
                      value={form.specApplicationId}
                      onChange={(e) => updateField('specApplicationId', e.target.value)}
                      placeholder="Formulasi pakan ternak"
                      className="zefa-admin-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-medium tracking-[0.12em] text-gold-antique uppercase">
                      {copy.handlingId}
                    </label>
                    <input
                      type="text"
                      value={form.specHandlingId}
                      onChange={(e) => updateField('specHandlingId', e.target.value)}
                      placeholder="Karung ekspor & curah"
                      className="zefa-admin-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-xs"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {isTranslating ? (
                  <div className="zefa-admin-subpanel flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-xs text-gold-light">
                    <span className="zefa-btn-spinner shrink-0" aria-hidden="true" />
                    <span>{copy.translatingBanner}</span>
                  </div>
                ) : wasAutoTranslated ? (
                  <div className="zefa-admin-subpanel flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-[11.5px] text-sand/85">
                    <svg
                      className="h-3.5 w-3.5 shrink-0 text-gold-light"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3.2 8.4 6.4 11.5 12.8 4.8"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>{copy.enAutoHint}</span>
                  </div>
                ) : null}

                <div>
                  <label className="block text-[11px] font-medium tracking-[0.14em] text-gold-antique uppercase">
                    {copy.categoryEn}
                  </label>
                  <input
                    type="text"
                    value={form.categoryEn}
                    onChange={(e) => updateEnField('category', 'categoryEn', e.target.value)}
                    placeholder="e.g. Agricultural Feed Material"
                    className="zefa-admin-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium tracking-[0.14em] text-gold-antique uppercase">
                    {copy.summaryEn}
                  </label>
                  <textarea
                    rows="3"
                    value={form.summaryEn}
                    onChange={(e) => updateEnField('summary', 'summaryEn', e.target.value)}
                    placeholder="Concise summary shown in the commodity catalog..."
                    className="zefa-admin-input mt-1.5 w-full resize-none rounded-xl px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium tracking-[0.14em] text-gold-antique uppercase">
                    {copy.detailsEn}
                  </label>
                  <textarea
                    rows="3"
                    value={form.detailsEn}
                    onChange={(e) => updateEnField('details', 'detailsEn', e.target.value)}
                    placeholder="Sorting discipline, quality notes, and export packing..."
                    className="zefa-admin-input mt-1.5 w-full resize-none rounded-xl px-4 py-3 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-3">
                  <div>
                    <label className="block text-[10.5px] font-medium tracking-[0.12em] text-gold-antique uppercase">
                      {copy.formEn}
                    </label>
                    <input
                      type="text"
                      value={form.specFormEn}
                      onChange={(e) => updateEnField('specForm', 'specFormEn', e.target.value)}
                      placeholder="Coarse brown granular meal"
                      className="zefa-admin-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-medium tracking-[0.12em] text-gold-antique uppercase">
                      {copy.applicationEn}
                    </label>
                    <input
                      type="text"
                      value={form.specApplicationEn}
                      onChange={(e) =>
                        updateEnField('specApplication', 'specApplicationEn', e.target.value)
                      }
                      placeholder="Animal feed formulation"
                      className="zefa-admin-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-medium tracking-[0.12em] text-gold-antique uppercase">
                      {copy.handlingEn}
                    </label>
                    <input
                      type="text"
                      value={form.specHandlingEn}
                      onChange={(e) =>
                        updateEnField('specHandling', 'specHandlingEn', e.target.value)
                      }
                      placeholder="Export sacks & bulk container"
                      className="zefa-admin-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-xs"
                    />
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Bottom Save Bar */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              disabled={isSaving}
              onClick={onCancel}
              className="zefa-admin-ghost-btn cursor-pointer rounded-xl px-5 py-3 text-xs font-medium disabled:opacity-60"
            >
              {copy.cancel}
            </button>
            <button
              type="submit"
              disabled={isSaving || isProcessingPhoto || isTranslating || isAutoTranslatingOnSave}
              className="zefa-btn-gold inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-xs font-semibold tracking-[0.03em] disabled:cursor-not-allowed disabled:opacity-75"
            >
              {isSaving || isAutoTranslatingOnSave ? (
                <span className="zefa-btn-spinner" aria-hidden="true" />
              ) : null}
              <span>
                {isAutoTranslatingOnSave
                  ? copy.translatingAndSaving
                  : isEditing
                    ? copy.saveChanges
                    : copy.saveProduct}
              </span>
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}

export default AdminProductFormPage
