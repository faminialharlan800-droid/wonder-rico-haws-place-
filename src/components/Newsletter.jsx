import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { db } from '../firebase'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'

const Newsletter = () => {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setStatus(null)

    try {
      await addDoc(collection(db, 'newsletter'), {
        email,
        createdAt: serverTimestamp()
      })
      setStatus('success')
      setEmail('')
    } catch (error) {
      console.error('Error subscribing to newsletter:', error)
      setStatus('error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="max-w-7xl mx-auto px-8 py-24">
      <div className="bg-[#FAF8F2] rounded-[80px] p-16 lg:p-24 text-center space-y-12 relative overflow-hidden">
        {/* Background Decorative Circles */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-river-gold/5 rounded-full -mr-32 -mt-32 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-river-dark/5 rounded-full -ml-32 -mb-32 blur-3xl" />

        <div className="space-y-4 relative z-10">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-river-gold font-black tracking-[0.5em] text-[11px] uppercase"
          >
            Stay Inspired
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-5xl lg:text-7xl font-serif text-river-dark italic font-bold max-w-4xl mx-auto leading-tight"
          >
            Join our circle for exclusive invitations
          </motion.h2>
        </div>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          onSubmit={handleSubmit}
          className="max-w-2xl mx-auto relative z-10"
        >
          <div className="bg-white p-3 rounded-full shadow-xl shadow-river-dark/5 flex flex-col md:flex-row items-center gap-4 border border-river-gold/10">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="flex-1 bg-transparent border-none px-8 py-4 text-river-dark font-medium placeholder:text-gray-300 focus:ring-0 w-full"
              required
            />
            <button
              disabled={loading}
              className="bg-river-dark text-white px-12 py-5 rounded-full font-black tracking-[0.2em] text-[11px] uppercase hover:bg-river-gold transition-all duration-500 shadow-lg shadow-river-dark/10 disabled:opacity-50 w-full md:w-auto"
            >
              {loading ? 'Joining...' : 'Join Now'}
            </button>
          </div>
          
          {status === 'success' && (
            <p className="mt-6 text-green-600 font-bold text-[10px] tracking-widest uppercase">
              Welcome to the inner circle. Stay tuned.
            </p>
          )}
          {status === 'error' && (
            <p className="mt-6 text-red-500 font-bold text-[10px] tracking-widest uppercase">
              Something went wrong. Please try again.
            </p>
          )}
        </motion.form>
      </div>
    </section>
  )
}

export default Newsletter
