import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'

export function SectionCard({ eyebrow, headline, subcopy, cta, index }) {
  const containerRef = useRef(null)
  const h2Ref = useRef(null)

  useEffect(() => {
    // Isolate entrance animations to specific ScrollTrigger points
    const ctx = gsap.context(() => {
      gsap.fromTo(containerRef.current,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 75%', // Entrance point
            onEnter: () => {
              // Exact single glitch burst on entrance as per instruction
              if (h2Ref.current) {
                h2Ref.current.style.animation = 'none'
                requestAnimationFrame(() => {
                  h2Ref.current.style.animation = 'glitch 400ms ease-out forwards'
                })
              }
            }
          }
        }
      )
    })
    
    return () => ctx.revert()
  }, [])

  return (
    <div ref={containerRef} className="section-card">
      <p className="eyebrow">{eyebrow}</p>
      <h2 ref={h2Ref} className="headline">{headline}</h2>
      <p className="subcopy">{subcopy}</p>
      {cta && <button className="cta-button">{cta}</button>}
    </div>
  )
}
