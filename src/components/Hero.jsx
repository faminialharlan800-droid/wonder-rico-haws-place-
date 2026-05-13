import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

// Hero component: Ang pinakaunang bahagi ng homepage na may malaking text at image
const Hero = () => {
  return (
    // Grid layout: 1 column sa mobile, 2 columns sa desktop
    <section className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8 md:gap-16 items-center overflow-hidden">
      {/* Left side: Text content */}
      <div className="relative z-10 order-2 lg:order-1">
        <div className="space-y-8 md:space-y-10">
          {/* Main title */}
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl md:text-6xl lg:text-[85px] xl:text-[115px] font-serif leading-[0.85] text-river-dark italic font-bold"
          >
            The Art of <br />
            <span className="text-river-gold not-italic font-black">River <br /> Living</span>
          </motion.h1>

          {/* Description */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
            className="text-gray-500 max-w-lg text-base md:text-lg leading-relaxed font-medium"
          >
            Discover a hidden riverfront sanctuary where time flows at your pace. 
            Experience luxury redefined through nature's quiet beauty at RICO HAW'S PLACE.
          </motion.p>

          {/* Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-wrap gap-4"
          >
            <Link 
              to="/contact"
              className="bg-river-dark text-white px-8 md:px-10 py-4 rounded-full font-black tracking-[0.2em] text-[11px] shadow-2xl shadow-river-dark/20 hover:scale-105 transition-transform flex items-center gap-3"
            >
              RESERVE STAY
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </Link>
            <Link 
              to="/about"
              className="bg-[#FAF8F2] text-river-dark px-8 md:px-10 py-4 rounded-full font-black tracking-[0.2em] text-[11px] hover:bg-white hover:shadow-xl transition-all flex items-center justify-center"
            >
              THE EXPERIENCE
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Right side: Image with floating card */}
      <div className="relative lg:h-[500px] xl:h-[700px] order-1 lg:order-2">
        <motion.div 
          initial={{ opacity: 0, x: 100, scale: 1.1 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-[30px] md:rounded-[48px] lg:rounded-[60px] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)]"
        >
          <img 
            src="/1.jpg.jpg" 
            alt="River Scenery" 
            className="w-full h-full object-cover scale-105 hover:scale-100 transition-transform duration-[2s]"
          />
        </motion.div>

        {/* Floating Card: Maliit na card na lumulutang sa ibabaw ng image */}
        <motion.div 
          initial={{ opacity: 0, y: 40, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1, delay: 0.9, ease: "easeOut" }}
          className="absolute -bottom-6 -left-4 md:-bottom-8 md:-left-12 bg-white/90 backdrop-blur-xl p-4 md:p-6 rounded-[24px] md:rounded-[32px] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] flex gap-3 md:gap-5 max-w-[280px] md:max-w-[340px] border border-white/50"
        >
          <div className="w-16 h-16 md:w-24 md:h-24 rounded-xl md:rounded-2xl overflow-hidden flex-shrink-0 shadow-lg">
            <img 
              src="/2.jpg.jpg" 
              alt="Nature" 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center gap-1">
            <h3 className="text-river-dark font-serif font-bold text-lg md:text-xl leading-tight">Quiet beauty of nature</h3>
            <p className="text-[10px] md:text-[11px] text-gray-400 font-medium">Experience luxury redefined</p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default Hero
