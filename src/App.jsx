import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

// Import Components
import Header from './components/Header'
import Hero from './components/Hero'
import Stats from './components/Stats'
import Features from './components/Features'
import Philosophy from './components/Philosophy'
import About from './components/About'
import Contact from './components/Contact'
import Pricing from './components/Pricing'
import Services from './components/Services'
import Newsletter from './components/Newsletter'
import Footer from './components/Footer'
import AdminLogin from './components/AdminLogin'
import AdminDashboard from './components/AdminDashboard'
import Chatbot from './components/Chatbot'

// Page Wrapper Component for consistent animations
const PageWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    transition={{ duration: 0.5 }}
    className="space-y-12"
  >
    {children}
    <Footer />
  </motion.div>
)

function App() {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = React.useState(false)
  const [userRole, setUserRole] = React.useState('ADMIN')

  return (
    <Router>
      <div className="min-h-screen bg-river-bg selection:bg-river-gold/30 overflow-x-hidden">
        <Routes>
          {/* Admin Route - No Header/Main Wrapper */}
          <Route 
            path="/admin" 
            element={
              isAdminLoggedIn ? (
                <AdminDashboard 
                  onLogout={() => setIsAdminLoggedIn(false)} 
                  userRole={userRole}
                />
              ) : (
                <AdminLogin onLoginSuccess={(role) => {
                  setUserRole(role)
                  setIsAdminLoggedIn(true)
                }} />
              )
            } 
          />

          {/* Main Site Routes */}
          <Route
            path="/*"
            element={
              <>
                <Header />
                {/* Main container: Responsive padding for mobile and desktop */}
                <main className="max-w-7xl mx-auto px-4 md:px-8 py-12">
                  <AnimatePresence mode="wait">
                    <Routes>
                      <Route path="/" element={<PageWrapper><Hero /><Stats /><Features /><Newsletter /></PageWrapper>} />
                      <Route path="/home" element={<Navigate to="/" replace />} />
                      <Route path="/services" element={<PageWrapper><Services /></PageWrapper>} />
                      <Route path="/pricing" element={<PageWrapper><Pricing /></PageWrapper>} />
                      <Route path="/about" element={<PageWrapper><About /></PageWrapper>} />
                      <Route path="/contact" element={<PageWrapper><Contact /></PageWrapper>} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </AnimatePresence>
                </main>
                
                {/* Chatbot Support */}
                <Chatbot />

                {/* Background Decorative Elements */}
                <div className="fixed top-0 right-0 -z-10 w-[500px] h-[500px] bg-river-gold/5 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2" />
                <div className="fixed bottom-0 left-0 -z-10 w-[600px] h-[600px] bg-river-dark/5 blur-[150px] rounded-full -translate-x-1/2 translate-y-1/2" />
              </>
            }
          />
        </Routes>
      </div>
    </Router>
  )
}

export default App
