import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'

const VIEWPORT_MARGIN = 12
const MENU_GAP = 6

export default function SelectDropdown({
  id,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  ariaLabel,
  disabled = false,
  variant = 'default',
  align = 'left',
  className = '',
}) {
  const autoId = useId()
  const triggerId = id || `sd-${autoId}`
  const listboxId = `${triggerId}-list`
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 180, placement: 'bottom' })

  const triggerRef = useRef(null)
  const menuRef = useRef(null)

  const selectedIndex = options.findIndex((o) => o.value === value)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null

  const updatePosition = useCallback(() => {
    const btn = triggerRef.current
    if (!btn) return
    const rect = btn.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    const estMenuHeight = Math.min(280, Math.max(88, options.length * 44 + 16))
    const spaceBelow = vh - rect.bottom - VIEWPORT_MARGIN
    const spaceAbove = rect.top - VIEWPORT_MARGIN
    const placeAbove = spaceBelow < estMenuHeight && spaceAbove > spaceBelow

    const width = Math.max(rect.width, variant === 'compact' ? 168 : rect.width)
    const clampedWidth = Math.min(width, vw - VIEWPORT_MARGIN * 2)
    let left = align === 'right' ? rect.right - clampedWidth : rect.left
    left = Math.max(VIEWPORT_MARGIN, Math.min(left, vw - clampedWidth - VIEWPORT_MARGIN))

    const top = placeAbove
      ? Math.max(VIEWPORT_MARGIN, rect.top - MENU_GAP)
      : Math.min(vh - VIEWPORT_MARGIN, rect.bottom + MENU_GAP)

    setCoords({
      top,
      left,
      width: clampedWidth,
      placement: placeAbove ? 'top' : 'bottom',
    })
  }, [align, options.length, variant])

  useLayoutEffect(() => {
    if (!open) return undefined
    updatePosition()
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0)

    const handleReposition = () => updatePosition()
    window.addEventListener('resize', handleReposition)
    window.addEventListener('scroll', handleReposition, true)
    return () => {
      window.removeEventListener('resize', handleReposition)
      window.removeEventListener('scroll', handleReposition, true)
    }
  }, [open, selectedIndex, updatePosition])

  useEffect(() => {
    if (!open) return undefined
    const handleOutside = (e) => {
      if (triggerRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return
      setOpen(false)
    }
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('touchstart', handleOutside, { passive: true })
    window.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('touchstart', handleOutside)
      window.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  const commit = (option) => {
    if (!option || option.disabled) return
    onChange?.(option.value)
    setOpen(false)
    triggerRef.current?.focus()
  }

  const moveFocus = (delta) => {
    if (!options.length) return
    setActiveIndex((prev) => {
      let next = prev < 0 ? 0 : prev + delta
      if (next < 0) next = options.length - 1
      if (next >= options.length) next = 0
      return next
    })
  }

  const onKeyDown = (e) => {
    if (disabled) return
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        setOpen(true)
      }
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      moveFocus(1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      moveFocus(-1)
    } else if (e.key === 'Home') {
      e.preventDefault()
      setActiveIndex(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      setActiveIndex(options.length - 1)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (activeIndex >= 0 && options[activeIndex]) {
        commit(options[activeIndex])
      }
    } else if (e.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div className={`ui-select ${variant} ${open ? 'open' : ''} ${className}`.trim()}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        className="ui-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-label={ariaLabel}
        onClick={() => !disabled && setOpen((cur) => !cur)}
        onKeyDown={onKeyDown}
      >
        <span className="ui-select-value">
          {selected?.tone && <span className={`ui-select-dot ${selected.tone}`} aria-hidden="true" />}
          {selected?.icon && <span className="ui-select-icon">{selected.icon}</span>}
          <span className={selected ? 'ui-select-text' : 'ui-select-placeholder'}>
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown size={15} className="ui-select-chevron" aria-hidden="true" />
      </button>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                key={listboxId}
                style={{
                  position: 'fixed',
                  left: coords.left,
                  top: coords.placement === 'bottom' ? coords.top : undefined,
                  bottom: coords.placement === 'top' ? window.innerHeight - coords.top : undefined,
                  width: coords.width,
                  zIndex: 420,
                }}
                initial={{ opacity: 0, y: coords.placement === 'top' ? 6 : -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: coords.placement === 'top' ? 4 : -4, scale: 0.98 }}
                transition={{ duration: 0.14, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <div
                  ref={menuRef}
                  id={listboxId}
                  role="listbox"
                  aria-labelledby={triggerId}
                  className={`ui-select-menu glass ${coords.placement}`}
                >
                  {options.map((opt, idx) => {
                    const isSelected = opt.value === value
                    const isActive = idx === activeIndex
                    return (
                      <button
                        key={String(opt.value)}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        disabled={opt.disabled}
                        className={`ui-select-option${isSelected ? ' selected' : ''}${isActive ? ' active' : ''}`}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={(e) => {
                          e.stopPropagation()
                          commit(opt)
                        }}
                      >
                        <span className="ui-select-opt-main">
                          {opt.tone && <span className={`ui-select-dot ${opt.tone}`} aria-hidden="true" />}
                          {opt.icon && <span className="ui-select-icon">{opt.icon}</span>}
                          <span className="ui-select-opt-copy">
                            <span className="ui-select-opt-label">{opt.label}</span>
                            {opt.description && <small className="ui-select-opt-desc">{opt.description}</small>}
                          </span>
                        </span>
                        {isSelected && <Check size={14} className="ui-select-check" aria-hidden="true" />}
                      </button>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  )
}
