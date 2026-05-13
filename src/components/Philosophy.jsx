import React from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

const Philosophy = () => {
  return (
    <section className="bg-river-dark rounded-[60px] mx-4 lg:mx-8 py-24 px-12 lg:px-24 overflow-hidden relative">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
        <div className="relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="rounded-[40px] overflow-hidden aspect-[4/5]"
          >
            <img 
              src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=1000" 
              alt="Philosophy" 
              className="w-full h-full object-cover"
            />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="absolute -bottom-10 -left-10 bg-river-gold p-8 rounded-[40px] text-river-dark font-black text-center shadow-2xl min-w-[220px] flex flex-col items-center justify-center leading-tight"
          >
            <p className="text-[10px] tracking-[0.3em] mb-3 uppercase opacity-80">Best River</p>
            <p className="text-xl font-black tracking-tight mb-1">SANCTUARY</p>
            <p className="text-2xl font-black">2025</p>
          </motion.div>
        </div>

        <div className="text-white space-y-10">
          
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-6xl lg:text-[85px] font-serif italic leading-[0.95] font-bold"
          >
            Flow is the <br />
            Ultimate Luxury
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-white/60 text-xl lg:text-2xl italic font-serif leading-relaxed max-w-xl"
          >
            "We didn't just build a resort; we cultivated a sanctuary by the water. 
            Our philosophy is rooted in the belief that true relaxation comes from a 
            deep connection with the river's flow."
          </motion.p>

          <motion.button
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex items-center gap-4 group"
          >
            <span className="font-black tracking-[0.2em] text-[11px] border-b border-white pb-1 group-hover:text-river-gold group-hover:border-river-gold transition-all uppercase">Read Our Story</span>
            <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-river-gold group-hover:border-river-gold transition-all">
              <ArrowRight className="w-4 h-4 text-white group-hover:text-river-dark transition-colors" />
            </div>
          </motion.button>
        </div>
      </div>
    </section>
  )
}

export default Philosophy
