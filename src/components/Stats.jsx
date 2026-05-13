import React from 'react'
import { motion } from 'framer-motion'

const Stats = () => {
  const stats = [
    { value: "150+", label: "EXQUISITE STAYS" },
    { value: "25", label: "RIVERFRONT ACRES" },
    { value: "4.9/5", label: "GUEST REVIEWS" }
  ]

  return (
    <section className="max-w-7xl mx-auto px-8 py-20">
      <div className="grid md:grid-cols-3">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: index * 0.2 }}
            className={`flex flex-col items-center py-12 px-8 relative`}
          >
            {/* Divider Line */}
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[1px] h-20 bg-river-gold/20 hidden md:block" />
            
            <h4 className="text-5xl lg:text-7xl font-serif text-river-gold italic font-bold mb-4 tracking-tight">
              {stat.value}
            </h4>
            <p className="text-[10px] font-black text-river-dark/40 tracking-[0.3em] uppercase">
              {stat.label}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

export default Stats
