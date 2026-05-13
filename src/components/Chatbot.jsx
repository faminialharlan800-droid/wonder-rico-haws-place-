import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, X, Send, User, Bot, Loader2, ShieldCheck } from 'lucide-react'
import { db } from '../firebase'
import { collection, addDoc, serverTimestamp, doc, onSnapshot, query, where, orderBy } from 'firebase/firestore'

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [isAdminOnline, setIsAdminOnline] = useState(false)
  const [sessionId] = useState(() => {
    const saved = localStorage.getItem('rico_chat_session')
    if (saved) return saved
    const newSession = `session_${Date.now()}`
    localStorage.setItem('rico_chat_session', newSession)
    return newSession
  })

  // Listen for global toggle chat event
  useEffect(() => {
    const handleToggle = (e) => {
      if (e.detail?.forceOpen) {
        setIsOpen(true)
      } else {
        setIsOpen(prev => !prev)
      }
    }
    window.addEventListener('toggleChat', handleToggle)
    return () => window.removeEventListener('toggleChat', handleToggle)
  }, [])
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  // Initial welcome message based on admin status
  useEffect(() => {
    setMessages([{
      id: 'welcome',
      type: 'bot',
      text: isAdminOnline 
        ? 'Mabuhay! Ako si Rico. Online ang aming admin ngayon. Paano kita matutulungan?' 
        : 'Mabuhay! Ako si Rico, ang iyong virtual assistant. Offline ang aming admin sa ngayon, pero handa akong tumulong sa iyong mga katanungan. Ano ang maipaglilingkod ko?'
    }])
  }, [isAdminOnline])

  // Listen to Admin Status
  useEffect(() => {
    const adminStatusRef = doc(db, 'admin', 'status')
    const unsubscribe = onSnapshot(adminStatusRef, (doc) => {
      if (doc.exists()) {
        setIsAdminOnline(doc.data().online)
      }
    }, (error) => {
      console.log("Firestore admin status permission error, defaulting to offline")
      setIsAdminOnline(false)
    })
    return () => unsubscribe()
  }, [])

  // Listen to messages in this session (for admin replies)
  useEffect(() => {
    const q = query(
      collection(db, 'chats'),
      where('sessionId', '==', sessionId),
      orderBy('timestamp', 'asc')
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sessionMsgs = []
      snapshot.forEach((doc) => {
        const data = doc.data()
        sessionMsgs.push({
          id: doc.id,
          type: data.type,
          text: data.text,
          timestamp: data.timestamp
        })
      })

      setMessages(prev => {
        const welcome = prev.find(m => m.id === 'welcome')
        
        // Filter out optimistic messages that are now in Firestore (by matching text)
        const syncedTexts = new Set(sessionMsgs.map(m => m.text))
        const pendingMsgs = prev.filter(m => m.id.startsWith('temp_') && !syncedTexts.has(m.text))
        
        const combined = welcome ? [welcome, ...sessionMsgs, ...pendingMsgs] : [...sessionMsgs, ...pendingMsgs]
        
        // Sort by timestamp, but put null (pending) at the end
        return combined.sort((a, b) => {
          if (a.id === 'welcome') return -1
          if (b.id === 'welcome') return 1
          if (!a.timestamp) return 1
          if (!b.timestamp) return -1
          return a.timestamp?.toMillis?.() - b.timestamp?.toMillis?.()
        })
      })
    }, (error) => {
      console.log("Firestore chats permission error, using local messages only")
    })

    return () => unsubscribe()
  }, [sessionId])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping])

  const botResponses = [
    { keywords: ['hi', 'hello', 'mabuhay', 'kamusta', 'uy', 'hoy', 'pau', 'test'], response: 'Mabuhay! Ako si Rico. Kamusta ang iyong araw? May maipaglilingkod ba ako tungkol sa aming sanctuary?' },
    { keywords: ['sino ka', 'ano ka', 'ano ito', 'ano yun', 'anong meron', 'ano yan', 'ano'], response: 'Ako si Rico, ang virtual assistant ng Rico Haws Place. Ang aming sanctuary ay isang riverfront escape sa Bintalan, Bongabong kung saan maaari kang mag-relax, mag-swimming sa ilog, at mag-enjoy sa aming mga kubo.' },
    { keywords: ['presyo', 'rates', 'magkano', 'pricing', 'price', 'pila', 'bayad'], response: 'Ang aming rates ay: Daylight Pass (₱150), Twilight Pass (₱200), at Little Explorers (₱100). Para sa mga Kubo: Riverside (₱500), Grand (₱1,000), at Royal (₱3,500).' },
    { keywords: ['book', 'reserve', 'reservation', 'paano', 'pa-book', 'paano mag book'], response: 'Madali lang! I-click lamang ang "Reserve Now" sa aming website. Pipili ka ng petsa, ilalagay ang guest details, at magbabayad via GCash, Paymaya, o Card.' },
    { keywords: ['location', 'saan', 'bintalan', 'bongabong', 'lugar', 'mapa', 'map'], response: 'Matatagpuan kami sa Bintalan, Bongabong. Perfect spot ito para sa mga mahilig sa nature at malinis na ilog!' },
    { keywords: ['discount', 'senior', 'pwd', 'discounted'], response: 'Yes po! May 40% discount kami para sa Senior Citizens at PWDs. Siguraduhin lang na piliin ang tamang guest type sa aming booking form.' },
    { keywords: ['payment', 'bayad', 'gcash', 'paymaya', 'card', 'credit card', 'mode of payment'], response: 'Tumatanggap kami ng GCash, Paymaya, at Credit Card. Pagkatapos mong mag-fill up ng details, lalabas ang aming QR code at payment instructions.' },
    { keywords: ['check in', 'check out', 'oras', 'time', 'sched', 'schedule'], response: 'Daylight: 8AM-5PM | Twilight: 6PM-12AM. Ang check-in/out dates ay nakadepende sa iyong napiling package.' },
    { keywords: ['pagkain', 'food', 'drinks', 'luto', 'kain', 'restaurant', 'alak'], response: 'Maaari kayong magdala ng sariling pagkain at gamitin ang aming grill stations. Mayroon din kaming malapit na stores para sa inyong mga pangangailangan.' },
    { keywords: ['ilog', 'swimming', 'ligo', 'pool', 'tubig'], response: 'Ang aming main attraction ay ang malinis at malamig na ilog! Mayroon kaming safe swimming areas para sa bata at matanda.' },
    { keywords: ['contact', 'number', 'phone', 'tawag', 'email', 'messenger'], response: 'Tawagan kami sa 0912 345 6789 o mag-email sa info@ricohawsplace.com. Pwede rin kaming i-message sa aming Contact form.' }
  ]

  // Helper function to save chat to localStorage
  const saveChatToLocalStorage = (message) => {
    const allChats = JSON.parse(localStorage.getItem('ricoAllChats') || '[]')
    const msgWithId = {
      ...message,
      id: message.id || `msg_${Date.now()}`
    }
    allChats.push(msgWithId)
    localStorage.setItem('ricoAllChats', JSON.stringify(allChats))
    
    // Also save per-session messages
    const sessionChats = JSON.parse(localStorage.getItem(`ricoChat_${sessionId}`) || '[]')
    sessionChats.push(msgWithId)
    localStorage.setItem(`ricoChat_${sessionId}`, JSON.stringify(sessionChats))
    
    // Dispatch custom event to notify same-window listeners (like admin dashboard)
    window.dispatchEvent(new CustomEvent('ricoChatUpdate', { 
      detail: { sessionId, message: msgWithId } 
    }))
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!inputValue.trim()) return

    const userText = inputValue
    setInputValue('')
    
    const userMessage = {
      id: `temp_user_${Date.now()}`,
      type: 'user',
      text: userText,
      timestamp: new Date()
    }
    
    // 1. Optimistic Update for User Message
    setMessages(prev => [...prev, userMessage])
    
    // 2. Save to localStorage FIRST
    saveChatToLocalStorage(userMessage)

    // 3. Save User Message to Firestore
    try {
      await addDoc(collection(db, 'chats'), {
        sessionId,
        type: 'user',
        text: userText,
        timestamp: serverTimestamp(),
        guestName: 'GUEST'
      })
    } catch (err) {
      console.log("Firestore not available, using localStorage only")
    }

    // 4. Trigger Bot Response
    setIsTyping(true)
    
    setTimeout(async () => {
      try {
        const queryText = userText.toLowerCase()
        let botText = ""
        
        // Improved Matching Logic
        let bestMatch = null
        let maxMatches = 0
        for (const item of botResponses) {
          const matchCount = item.keywords.filter(k => queryText.includes(k.toLowerCase())).length
          if (matchCount > maxMatches) {
            maxMatches = matchCount
            bestMatch = item.response
          }
        }

        if (bestMatch) {
          botText = bestMatch
        } else if (!isAdminOnline) {
          botText = "Pasensya na, hindi ko gaanong naintindihan ang iyong tanong. Maaari mo bang itanong ang tungkol sa aming Rates, Location, o kung paano mag-Book?"
        } else {
          botText = "Sandali lamang po, ipapaalam ko sa aming admin ang iyong katanungan. Maaari ka ring magtanong tungkol sa aming packages habang naghihintay."
        }

        const botMessage = {
          id: `temp_bot_${Date.now()}`,
          type: 'bot',
          text: botText,
          timestamp: new Date()
        }

        // 5. Optimistic Update for Bot Response
        setMessages(prev => [...prev, botMessage])
        
        // 6. Save bot message to localStorage
        saveChatToLocalStorage(botMessage)

        // 7. Save Bot Response to Firestore
        try {
          await addDoc(collection(db, 'chats'), {
            sessionId,
            type: 'bot',
            text: botText,
            timestamp: serverTimestamp()
          })
        } catch (err) {
          console.log("Firestore not available, using localStorage only")
        }

      } catch (err) {
        console.error("Error in bot response logic:", err)
      } finally {
        setIsTyping(false)
      }
    }, 1500)
  }

  return (
    <div className="fixed bottom-8 right-8 z-[150]">
      {/* Chat Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-river-gold rounded-full shadow-2xl flex items-center justify-center text-white relative group"
      >
        {isOpen ? <X className="w-8 h-8" /> : <MessageCircle className="w-8 h-8" />}
        {!isOpen && (
          <span className="absolute -top-12 right-0 bg-white text-river-dark text-[10px] font-black px-4 py-2 rounded-xl shadow-xl border border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap uppercase tracking-widest">
            Need Help? Chat with {isAdminOnline ? 'Admin' : 'Rico'}!
          </span>
        )}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20, transformOrigin: 'bottom right' }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="absolute bottom-20 right-0 w-[350px] md:w-[400px] bg-white rounded-[40px] shadow-2xl border border-gray-50 overflow-hidden flex flex-col h-[500px]"
          >
            {/* Header */}
            <div className="bg-river-dark p-6 flex items-center gap-4">
              <div className="w-12 h-12 bg-river-gold rounded-2xl flex items-center justify-center text-white">
                {isAdminOnline ? <User className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
              </div>
              <div>
                <h4 className="text-white font-serif italic font-bold text-lg">{isAdminOnline ? 'Rico Admin' : 'Rico Assistant'}</h4>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${isAdminOnline ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
                  <span className="text-white/60 text-[10px] font-black uppercase tracking-widest">
                    {isAdminOnline ? 'Online Support' : 'Offline'}
                  </span>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-[#FAF8F2]/50">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-3 max-w-[80%] ${msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm ${
                      msg.type === 'user' ? 'bg-river-gold text-white' : 
                      msg.type === 'admin' ? 'bg-[#1B2E26] text-[#C1A461]' : // Admin specific color
                      'bg-river-dark text-white' // Bot color
                    }`}>
                      {msg.type === 'user' ? <User className="w-4 h-4" /> : 
                       msg.type === 'admin' ? <ShieldCheck className="w-4 h-4" /> : // Admin icon
                       <Bot className="w-4 h-4" />}
                    </div>
                    <div className={`p-4 rounded-3xl text-xs font-medium leading-relaxed ${
                      msg.type === 'user' 
                      ? 'bg-river-gold text-white rounded-br-none shadow-lg shadow-river-gold/10' 
                      : msg.type === 'admin'
                      ? 'bg-[#1B2E26] text-white rounded-bl-none shadow-sm border border-[#C1A461]/20'
                      : 'bg-white text-river-dark rounded-bl-none shadow-sm border border-gray-100'
                    }`}>
                      {msg.text}
                      {msg.type === 'admin' && (
                        <div className="text-[8px] font-black uppercase tracking-[0.2em] text-[#C1A461] mt-2 border-t border-[#C1A461]/10 pt-2">
                          Rico Admin
                        </div>
                      )}
                      {msg.type === 'bot' && msg.id !== 'welcome' && (
                        <div className="text-[8px] font-black uppercase tracking-[0.2em] text-gray-400 mt-2 border-t border-gray-50 pt-2">
                          AI Assistant
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="flex gap-3 items-center bg-white p-4 rounded-3xl rounded-tl-none border border-gray-100 shadow-sm">
                    <Loader2 className="w-3 h-3 animate-spin text-river-gold" />
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Rico is typing...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-6 bg-white border-t border-gray-50 flex gap-3">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask me something..."
                className="flex-1 bg-[#F8F9FA] border-none rounded-2xl px-6 py-4 text-xs font-bold tracking-widest focus:ring-2 focus:ring-river-gold/20 transition-all"
              />
              <button
                type="submit"
                className="w-12 h-12 bg-river-dark text-white rounded-2xl flex items-center justify-center hover:bg-river-gold transition-all shadow-lg shadow-river-dark/10"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Chatbot
