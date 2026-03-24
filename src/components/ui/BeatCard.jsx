import React, { useRef, useEffect, useState, useMemo } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { VH_MULTIPLIER } from '../../data/journeyBeats'

gsap.registerPlugin(ScrollTrigger)

/**
 * BeatCard component renders narrative overlays with high-end GSAP entrance animations.
 * It features a performance-optimized unmounting strategy for long-scroll sessions.
 */
const BeatCard = React.memo(({ vh, side, eyebrow, headline, body, pills, variant, persist }) => {
  const containerRef = useRef()
  const headlineRef = useRef()
  const bodyRef = useRef()
  const pillsRef = useRef()
  
  const [mounted, setMounted] = useState(false)

  // PILLAR 2: Intersection Observer with 150vh proximity window for component unmounting.
  useEffect(() => {
    // We create a ghost element in the DOM to keep the observer target stable 
    // even when the card itself is unmounted. 
    // However, for this implementation, we'll monitor the container position.
    const st = ScrollTrigger.create({
      trigger: `#beat-spacer-${vh}`,
      start: 'top 250%', // 150vh buffer below viewport
      end: 'bottom -150%', // 150vh buffer above viewport
      onToggle: (self) => {
        if (self.isActive) {
          setMounted(true)
        } else if (self.progress === 1) {
          // Unmount if we've scrolled past the 150% threshold
          setMounted(false)
        }
      }
    })

    return () => st.kill()
  }, [vh])

  // PILLAR 3: GSAP Scrollytelling animations for text reveal.
  useEffect(() => {
    if (!mounted || !containerRef.current) return
    
    const card = containerRef.current
    const words = card.querySelectorAll('.headline-word')
    const pillsList = card.querySelectorAll('.pill-item')
    
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: card,
        start: 'top 85%',
        end: persist ? `+=${persist}vh` : 'bottom 20%',
        toggleActions: 'play reverse play reverse',
      }
    })

    // 1. Fade the whole card in slightly
    tl.to(card, { opacity: 1, duration: 0.2 }, 0)

    // 2. Headline masked reveal (PILLAR 3c)
    tl.to(words, {
      y: '0%',
      stagger: 0.06,
      duration: 0.7,
      ease: 'power3.out',
      onComplete: () => {
        // Trigger glitch effect after text reveal completes
        if (headlineRef.current) {
          headlineRef.current.classList.add('animate-glitch-fast')
          setTimeout(() => headlineRef.current?.classList.remove('animate-glitch-fast'), 1000)
        }
      }
    }, 0)

    // 3. Body text fade with 0.3s delay after headline completes
    tl.fromTo(bodyRef.current, 
      { opacity: 0 },
      { opacity: 1, duration: 0.8, ease: 'power2.out' },
      "+=0.3"
    )

    // 4. Pills stagger entrance
    if (pillsList.length > 0) {
      tl.fromTo(pillsList,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, stagger: 0.05, duration: 0.4, ease: 'power2.out' },
        0.5
      )
    }

    return () => tl.kill()
  }, [mounted, persist])

  const ParentingStyles = side === 'left' ? 'left-[8vw]' : side === 'right' ? 'right-[8vw]' : 'left-0 right-0 mx-auto text-center'
  
  const getContainerStyles = () => {
    const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
    const baseGlass = `absolute ${ParentingStyles} w-full text-white z-10 pointer-events-auto opacity-0`
    
    // Technical Performance Pillar: Using hardware-accelerated backdrop filters
    const glassEffects = isMobile 
      ? 'bg-[#08080c]/95' 
      : 'bg-[rgba(5,5,8,0.76)] backdrop-blur-[24px] saturate-[1.6] brightness-[0.9]'
    
    if (variant === 'fullwidth' || variant === 'fullwidth_line' || variant === 'cta') {
      const fullWidthGlass = isMobile ? 'bg-[#08080c]/80' : 'bg-black/40 backdrop-blur-[8px]'
      return `absolute left-0 right-0 text-center text-white px-4 w-full flex flex-col items-center justify-center pointer-events-auto opacity-0 ${fullWidthGlass} py-20`
    }
    
    if (variant === 'quote') {
      return `${baseGlass} max-w-[480px] p-8 pb-6 bg-black/40 backdrop-blur-[12px] rounded-lg`
    }

    if (variant === 'alert') {
      return `${baseGlass} max-w-[480px] p-8 pb-6 rounded-xl border-[0.5px] border-[#FF8C00]/35 ${glassEffects} shadow-[0_20px_50px_rgba(0,0,0,0.5)]`
    }

    return `${baseGlass} max-w-[480px] p-8 pb-6 rounded-xl border-[0.5px] border-white/10 ${glassEffects} shadow-[0_20px_50px_rgba(0,0,0,0.3)]`
  }

  // Pre-split headline for masked reveal effect
  const splitHeadline = useMemo(() => {
    if (!headline) return null
    return headline.split(' ').map((word, i) => (
      <span key={i} className="inline-block overflow-hidden mr-[0.25em] last:mr-0">
        <span className="headline-word inline-block translate-y-[110%]">
          {word}
        </span>
      </span>
    ))
  }, [headline])

  return (
    <>
      {/* Invisible spacer to maintain layout and scroll intersection when component is unmounted */}
      <div 
        id={`beat-spacer-${vh}`} 
        className="absolute w-1 h-1 pointer-events-none" 
        style={{ top: `${vh * VH_MULTIPLIER}vh` }} 
      />

      {mounted && (
        <div ref={containerRef} className={`${getContainerStyles()} glass-panel`} style={{ top: `${vh * VH_MULTIPLIER}vh` }}>
          {eyebrow && <p className="text-[11px] uppercase tracking-[0.12em] text-white/40 mb-2">{eyebrow}</p>}
          
          {variant === 'quote' ? (
            <blockquote ref={bodyRef} className="text-3xl italic font-light text-white mb-4 leading-tight font-space">
              {body.split('\n').map((line, i) => (
                <span key={i} className={i !== 0 ? 'block text-sm text-white/50 mt-4 not-italic font-sans tracking-wide' : ''}>
                  {line}
                </span>
              ))}
            </blockquote>
          ) : (
            <>
              <h2 ref={headlineRef} className={`font-space font-bold uppercase tracking-tight text-white mb-4 ${
                variant?.includes('fullwidth') ? 'text-[4rem] md:text-[6rem] leading-[1]' : 'text-[28px] leading-[1.2]'
              }`}>
                {splitHeadline}
              </h2>
              
              <p ref={bodyRef} className={`text-white/65 leading-relaxed ${
                variant?.includes('fullwidth') ? 'max-w-2xl mx-auto text-xl' : 'text-[15px]'
              }`}>
                {body}
              </p>

              {pills && pills.length > 0 && (
                <div ref={pillsRef} className={`mt-4 flex flex-wrap gap-2 ${variant?.includes('fullwidth') ? 'justify-center' : ''}`}>
                  {pills.map((pill, i) => (
                    <span key={i} className="pill-item inline-flex items-center px-3 py-1 rounded-full border-[0.5px] border-white/15 text-[11px] text-white/50 bg-white/5 whitespace-nowrap">
                      {pill}
                    </span>
                  ))}
                </div>
              )}

              {variant === 'cta' && (
                <div className="mt-12 flex flex-col items-center gap-6">
                  <div className="flex flex-wrap justify-center gap-4">
                    <button className="bg-white text-black px-8 py-4 text-[12px] uppercase tracking-[0.2em] font-bold hover:bg-white/90 transition-all duration-300 transform hover:scale-105 active:scale-95">
                      Explore NASA Missions
                    </button>
                    <button className="border border-white/20 hover:border-white/40 text-white px-8 py-4 text-[12px] uppercase tracking-[0.2em] font-bold transition-all duration-300 backdrop-blur-sm">
                      Share Your Journey
                    </button>
                  </div>
                  <p className="mt-4 text-[10px] text-white/30 uppercase tracking-[0.3em] font-medium">Mission Log 2031 — Final Entry</p>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </>
  )
})

export default BeatCard
