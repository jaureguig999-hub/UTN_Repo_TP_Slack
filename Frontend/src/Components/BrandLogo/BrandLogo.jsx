import React from 'react'
import './BrandLogo.css'

export default function BrandLogo({ compact = false, light = false, hideTextOnMobile = false }) {
  return (
    <span className={`brand-logo${compact ? ' brand-logo--compact' : ''}${light ? ' brand-logo--light' : ''}${hideTextOnMobile ? ' brand-logo--icon-mobile' : ''}`}>
      <svg
        className='brand-logo__icon'
        viewBox='0 0 32 32'
        width={compact ? 22 : 28}
        height={compact ? 22 : 28}
        aria-hidden='true'
      >
        <rect x='2' y='2' width='28' height='28' rx='8' fill='currentColor' />
        <rect x='8' y='9' width='7' height='7' rx='2' fill='#FFFFFF' />
        <rect x='17' y='9' width='7' height='7' rx='2' fill='#2BAC76' />
        <rect x='8' y='18' width='16' height='5' rx='2' fill='#ECB22E' />
      </svg>
      <span className='brand-logo__text'>TeamSpace</span>
    </span>
  )
}
