import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Mail, Lock, User, Loader2, ArrowRight } from 'lucide-react'
import { auth, db } from '../firebase'
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'

const AuthModal = ({ isOpen, onClose }) => {
  // State para malaman kung Login mode o Register mode ang modal
  const [isLogin, setIsLogin] = useState(true)
  // State para sa loading indicator habang nag-a-authenticate
  const [loading, setLoading] = useState(false)
  // State para sa mga error messages mula sa Firebase
  const [error, setError] = useState('')
  // State para sa mga input fields ng form
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  })

  // Function para i-update ang formData kapag nagta-type ang user
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  // Function para i-submit ang login o registration sa Firebase
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (isLogin) {
        // Login Logic: Ginagamit ang Firebase auth para mag-sign in
        await signInWithEmailAndPassword(auth, formData.email, formData.password)
      } else {
        // Registration Logic: Gumagawa ng bagong user account
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password)
        const user = userCredential.user
        
        // Pag-update ng profile name ng user sa Firebase Auth
        await updateProfile(user, { displayName: formData.name })
        
        // Pag-save ng karagdagang impormasyon ng user sa Firestore database
        await setDoc(doc(db, 'users', user.uid), {
          name: formData.name,
          email: formData.email,
          role: 'GUEST',
          createdAt: serverTimestamp()
        })
      }
      // Isasara ang modal pagkatapos ng matagumpay na login/register
      onClose()
    } catch (err) {
      console.error(err)
      // Pag-handle ng mga common na errors mula sa Firebase
      setError(err.message.includes('auth/user-not-found') ? 'User not found.' : 
               err.message.includes('auth/wrong-password') ? 'Invalid password.' : 
               err.message.includes('auth/email-already-in-use') ? 'Email already in use.' : 
               'An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop Overlay: Ang madilim na background sa likod ng modal */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-river-dark/60 backdrop-blur-sm"
      />

      {/* Main Modal Container */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-white w-full max-w-md rounded-[40px] p-8 lg:p-10 shadow-2xl relative overflow-hidden z-10"
      >
        <button 
          onClick={onClose}
          className="absolute top-8 right-8 p-2 hover:bg-gray-50 rounded-full transition-colors"
        >
          <X className="w-5 h-5 text-gray-400" />
        </button>

        <div className="space-y-6 text-center">
          <div className="space-y-2">
            <h2 className="text-3xl font-serif italic font-bold text-river-dark">
              {isLogin ? 'Welcome Back' : 'Join the Sanctuary'}
            </h2>
            <p className="text-river-gold font-black tracking-[0.4em] text-[8px] uppercase opacity-70">
              {isLogin ? 'Secure Guest Access' : 'Create Your Identity'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4">
              {/* Pangalan field: Ipinapakita lang kapag Register mode */}
              {!isLogin && (
                <div className="relative group">
                  <User className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-river-gold opacity-50 group-focus-within:opacity-100 transition-opacity" />
                  <input 
                    type="text" 
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="FULL NAME"
                    className="w-full bg-[#FAF8F2] border-none rounded-[24px] pl-16 pr-6 py-4 text-river-dark font-black tracking-widest text-[10px] placeholder:text-gray-300 focus:ring-2 focus:ring-river-gold/20 transition-all"
                    required
                  />
                </div>
              )}

              {/* Email Address field */}
              <div className="relative group">
                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-river-gold opacity-50 group-focus-within:opacity-100 transition-opacity" />
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="EMAIL ADDRESS"
                  className="w-full bg-[#FAF8F2] border-none rounded-[24px] pl-16 pr-6 py-4 text-river-dark font-black tracking-widest text-[10px] placeholder:text-gray-300 focus:ring-2 focus:ring-river-gold/20 transition-all"
                  required
                />
              </div>

              {/* Password field */}
              <div className="relative group">
                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-river-gold opacity-50 group-focus-within:opacity-100 transition-opacity" />
                <input 
                  type="password" 
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="SECURE PASSWORD"
                  className="w-full bg-[#FAF8F2] border-none rounded-[24px] pl-16 pr-6 py-4 text-river-dark font-black tracking-widest text-[10px] placeholder:text-gray-300 focus:ring-2 focus:ring-river-gold/20 transition-all"
                  required
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-[9px] font-bold uppercase tracking-widest">{error}</p>}

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-river-dark text-white py-5 rounded-[24px] font-black tracking-[0.3em] text-[10px] uppercase hover:bg-river-gold transition-all duration-500 shadow-xl shadow-river-dark/10 disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {isLogin ? 'AUTHENTICATING...' : 'REGISTERING...'}
                </>
              ) : (
                <>
                  {isLogin ? 'ENTER SANCTUARY' : 'BECOME A MEMBER'} <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Toggle Button: Para magpalit sa pagitan ng Login at Register */}
          <div className="pt-2">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-[9px] font-black tracking-[0.2em] text-gray-400 uppercase hover:text-river-gold transition-colors"
            >
              {isLogin ? "New here? Join us instead" : "Already a member? Sign in"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default AuthModal
