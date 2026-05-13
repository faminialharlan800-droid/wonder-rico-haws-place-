import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { ShieldCheck, User, Lock, Loader2 } from 'lucide-react'
import { auth } from '../firebase'
import { signInWithEmailAndPassword } from 'firebase/auth'

const AdminLogin = ({ onLoginSuccess }) => {
  // State para sa mga input fields ng admin login
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  // State para sa napiling access level (ADMIN, STAFF, o ACCOUNTANT)
  const [role, setRole] = useState('ADMIN')
  // State para sa mga error messages at loading status
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Function para i-handle ang login process ng admin
  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      // Sinusubukang mag-login gamit ang Firebase Auth
      await signInWithEmailAndPassword(auth, email, password)
      // Kapag matagumpay, tinatawag ang onLoginSuccess na may kasamang napiling role
      onLoginSuccess(role)
    } catch (err) {
      console.error(err)
      // Error message kapag mali ang email o password
      setError('Invalid admin credentials or secure key.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-river-dark flex items-center justify-center p-8">
      {/* Animation Container para sa login box */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-lg rounded-[60px] p-12 lg:p-20 shadow-2xl relative overflow-hidden"
      >
        <div className="flex flex-col items-center text-center space-y-12">
          {/* Admin Icon: Visual indicator na para ito sa admin */}
          <div className="w-20 h-20 bg-river-gold rounded-3xl flex items-center justify-center shadow-lg shadow-river-gold/20">
            <ShieldCheck className="w-10 h-10 text-river-dark" />
          </div>

          {/* Portal Header */}
          <div className="space-y-4">
            <h2 className="text-5xl lg:text-6xl font-serif italic font-bold text-river-dark">Admin Portal</h2>
            <p className="text-river-gold font-black tracking-[0.4em] text-[10px] uppercase opacity-70">
              Restricted Sanctuary Access
            </p>
          </div>

          {/* Login Form: Dito nag-i-input ang admin */}
          <form onSubmit={handleLogin} className="w-full space-y-12">
            <div className="space-y-10">
              {/* Admin Email field */}
              <div className="space-y-4">
                <label className="text-river-gold font-black tracking-[0.2em] text-[10px] uppercase ml-8 block text-left">
                  Admin Email
                </label>
                <div className="relative group">
                  <User className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-river-gold opacity-50 group-focus-within:opacity-100 transition-opacity" />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="EMAIL"
                    className="w-full bg-[#FAF8F2] border-none rounded-[32px] pl-20 pr-8 py-7 text-river-dark font-black tracking-widest text-xs placeholder:text-gray-300 focus:ring-2 focus:ring-river-gold/20 transition-all"
                    required
                  />
                </div>
              </div>

              {/* Secure Key (Password) field */}
              <div className="space-y-4">
                <label className="text-river-gold font-black tracking-[0.2em] text-[10px] uppercase ml-8 block text-left">
                  Secure Key
                </label>
                <div className="relative group">
                  <Lock className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-river-gold opacity-50 group-focus-within:opacity-100 transition-opacity" />
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="PASSWORD"
                    className="w-full bg-[#FAF8F2] border-none rounded-[32px] pl-20 pr-8 py-7 text-river-dark font-black tracking-widest text-xs placeholder:text-gray-300 focus:ring-2 focus:ring-river-gold/20 transition-all"
                    required
                  />
                </div>
              </div>

              {/* Role Selection: Pagpili ng access level bago mag-login */}
              <div className="space-y-4">
                <label className="text-river-gold font-black tracking-[0.2em] text-[10px] uppercase ml-8 block text-left">
                  Access Level
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {['ADMIN', 'STAFF', 'ACCOUNTANT'].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`py-4 rounded-2xl text-[9px] font-black tracking-widest transition-all border-2 ${
                        role === r 
                          ? 'bg-river-gold border-river-gold text-river-dark' 
                          : 'bg-[#FAF8F2] border-transparent text-gray-400 hover:border-river-gold/30'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest">{error}</p>}

            {/* Submit Button: Enter Dashboard */}
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-river-dark text-white py-8 rounded-[32px] font-black tracking-[0.3em] text-xs uppercase hover:bg-river-gold transition-all duration-500 shadow-xl shadow-river-dark/10 disabled:opacity-50 flex items-center justify-center gap-4"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  AUTHENTICATING...
                </>
              ) : "Enter Dashboard"}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  )
}

export default AdminLogin
