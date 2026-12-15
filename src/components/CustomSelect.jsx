import { useEffect, useRef, useState } from 'react'

function CustomSelect({
  id,
  value,
  options = [],
  onChange,
  variant = 'admin',
  placeholder = 'Pilih opsi...',
  className = '',
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  const normalizedOptions = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt,
  )
  const selectedOption = normalizedOptions.find((opt) => opt.value === value)

  useEffect(() => {
    if (!open) return

    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const triggerClass =
    variant === 'line'
      ? `zefa-input-line zefa-select-trigger flex w-full cursor-pointer items-center justify-between gap-3 text-left ${
          open ? 'zefa-select-trigger--open' : ''
        }`
      : `zefa-admin-input zefa-select-trigger flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs ${
          open ? 'zefa-select-trigger--open' : ''
        }`

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={triggerClass}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <svg
          className={`h-4 w-4 shrink-0 text-gold-antique transition-transform duration-200 ${
            open ? 'rotate-180 text-gold-champagne' : ''
          }`}
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="m4 6 4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open ? (
        <ul
          role="listbox"
          aria-labelledby={id}
          className="zefa-select-menu absolute right-0 left-0 z-40 mt-2 max-h-60 overflow-y-auto rounded-2xl p-1.5 shadow-2xl"
        >
          {normalizedOptions.map((option) => {
            const isSelected = option.value === value
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange?.(option.value)
                    setOpen(false)
                  }}
                  className={`zefa-select-option flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium ${
                    isSelected ? 'zefa-select-option--selected' : ''
                  }`}
                >
                  <span className="leading-snug">{option.label}</span>
                  {isSelected ? (
                    <svg
                      className="h-3.5 w-3.5 shrink-0 text-gold-champagne"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="m3.5 8.5 3 3 6-6.5"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : null}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}

export default CustomSelect
