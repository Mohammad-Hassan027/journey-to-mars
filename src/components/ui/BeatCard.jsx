import React, { useRef, useEffect, useState } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const BeatCard = React.memo(({ vh, side, eyebrow, headline, body, pills, variant, persist }) => {
  const containerRef = useRef()
  const h2Ref = useRef()
  const [mounted, setMounted] = useState(false)

  // Intersection Observer to lazy mount GSAP ScrollTrigger (performance rule)
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    // Viewport is 100vh. A 600vh proximity window means rootMargin: '300% 0px' (300vh top/bottom)
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !mounted) {
        setMounted(true)
      }
    }, {
      rootMargin: '300% 0px'
    })

    observer.observe(el)
    return () => observer.disconnect()
  }, [mounted])

  // GSAP scroll setup once mounted
  useEffect(() => {
    if (!mounted || !containerRef.current) return
    const card = containerRef.current
    
    // Set initial state so it doesn't flicker before ScrollTrigger catches it
    gsap.set(card, { opacity: 0, y: 32 })

    const st = ScrollTrigger.create({
      trigger: card,
      start: 'top 85%',
      end: persist ? `+=${persist}vh` : 'bottom 20%',
      onEnter: () => {
        gsap.to(card, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' })
        if (h2Ref.current) {
          h2Ref.current.style.animation = 'none'
          requestAnimationFrame(() => h2Ref.current.style.animation = 'glitch 450ms ease-out forwards')
        }
      },
      onLeave: () => gsap.to(card, { opacity: 0, duration: 0.4 }),
      onEnterBack: () => gsap.to(card, { opacity: 1, y: 0, duration: 0.4 }),
      onLeaveBack: () => gsap.to(card, { opacity: 0, y: 16, duration: 0.3 })
    })

    return () => st.kill()
  }, [mounted, persist])

  const ParentingStyles = side === 'left' ? 'left-[8vw]' : side === 'right' ? 'right-[8vw]' : 'left-0 right-0 mx-auto text-center'
  
  // Dynamic tailwind string generator mapping our variants (glass effects are completely bypassed on mobile per instructions)
  const getContainerStyles = () => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768
    const baseGlass = `absolute ${ParentingStyles} w-full text-white z-10 transition-colors pointer-events-auto`
    const glassEffects = isMobile 
      ? 'bg-[#08080c]/90' 
      : 'bg-[rgba(8,8,12,0.72)] backdrop-blur-[16px] saturate-[1.4]'
    
    if (variant === 'fullwidth' || variant === 'fullwidth_line' || variant === 'cta') {
      return `absolute left-0 right-0 text-center text-white px-4 w-full flex flex-col items-center justify-center pointer-events-auto`
    }
    
    if (variant === 'quote') {
      return `${baseGlass} max-w-[480px] p-8 pb-6`
    }

    if (variant === 'alert') {
      return `${baseGlass} max-w-[480px] p-8 pb-6 rounded-xl border-[0.5px] border-[#FF8C00]/35 ${glassEffects}`
    }

    // Default Glass
    return `${baseGlass} max-w-[480px] p-8 pb-6 rounded-xl border-[0.5px] border-white/10 ${glassEffects}`
  }

  return (
    <div ref={containerRef} className={getContainerStyles()} style={{ top: `${vh}vh` }}>
      {eyebrow && <p className="text-[11px] uppercase tracking-[0.12em] text-white/40 mb-2">{eyebrow}</p>}
      
      {variant === 'quote' ? (
        <blockquote className="text-3xl italic font-light text-white mb-4 leading-tight font-space">
          {body.split('\n').map((line, i) => <span key={i} className={i !== 0 ? 'block text-sm text-white/50 mt-4 not-italic font-sans tracking-wide' : ''}>{line}</span>)}
        </blockquote>
      ) : variant === 'fullwidth_line' ? (
        <>
          <hr className="border-white/20 w-32 mx-auto mb-6" />
          <h2 ref={h2Ref} className="text-[4rem] md:text-[6rem] font-bold text-white mb-4 uppercase tracking-widest font-space">{headline}</h2>
          <div className="text-xl leading-relaxed text-white/60 mb-8 max-w-2xl mx-auto space-y-2">
            {body.split('\n').map((line, i) => <p key={i}>{line}</p>)}
          </div>
          <hr className="border-white/20 w-32 mx-auto mt-6" />
        </>
      ) : variant === 'fullwidth' ? (
        <>
          <h2 ref={h2Ref} className="text-[4rem] md:text-[6rem] font-bold text-white mb-4 uppercase tracking-widest font-space leading-[1]">{headline}</h2>
          <p className="text-xl text-white/50 max-w-2xl mx-auto">{body}</p>
        </>
      ) : variant === 'cta' ? (
        <>
          <h2 ref={h2Ref} className="text-[3.5rem] font-bold text-white mb-6 font-space">{headline}</h2>
          <p className="text-lg text-white/70 max-w-xl mx-auto mb-10">{body}</p>
          <button className="bg-white text-black px-8 py-4 uppercase tracking-widest font-semibold hover:bg-gray-200 transition-colors mb-4 pointer-events-auto">Explore the Mission →</button>
          <a href="#" className="block text-white/50 hover:text-white underline text-sm transition-colors mb-8 pointer-events-auto">Read the full mission brief</a>
          <div className="flex gap-4">
             {/* Static Social Icons */}
             <div className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 cursor-pointer pointer-events-auto transition-colors" />
             <div className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 cursor-pointer pointer-events-auto transition-colors" />
          </div>
        </>
      ) : (
        <>
          <h2 ref={h2Ref} className="text-[28px] font-light text-white leading-[1.2] mb-3 font-space">{headline}</h2>
          <p className="text-[15px] leading-[1.7] text-white/65 line-clamp-2 md:line-clamp-none cursor-pointer md:cursor-auto"
             onClick={(e) => {
               if (window.innerWidth <= 768) e.currentTarget.classList.remove('line-clamp-2')
             }}
          >
            {body}
          </p>
          {pills && pills.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {pills.map((pill, i) => (
                <span key={i} className="inline-flex items-center justify-center text-[11px] tracking-[0.06em] px-3 py-1 rounded-full border-[0.5px] border-white/15 text-white/50 bg-black/20 whitespace-nowrap">
                  {pill}
                </span>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
})

export default BeatCard
