import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { MessageSquare, Clock, Send, ArrowRight, Phone, MapPin, Mail, Loader2 } from 'lucide-react'
import { db } from '../firebase'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'

// Contact component: Naglalaman ng contact form at impormasyon ng resort
const Contact = () => {
  // State para sa form data
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  })
  // State para malaman kung nagsu-submit pa
  const [isSubmitting, setIsSubmitting] = useState(false)
  // State para sa status ng submission (success o error)
  const [submitStatus, setSubmitStatus] = useState(null)

  // Function na tinatawag kapag nag-submit ang form
  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus(null)

    // Kumuha ng session ID mula sa localStorage o gumawa ng bago
    const sessionId = localStorage.getItem('rico_chat_session') || `session_${Date.now()}`
    if (!localStorage.getItem('rico_chat_session')) {
      localStorage.setItem('rico_chat_session', sessionId)
    }

    // Buuin ang chat content
    const chatContent = `GUEST INQUIRY:\nName: ${formData.name}\nEmail: ${formData.email}\nMessage: ${formData.message}`

    try {
      // I-save bilang formal inquiry sa Firestore
      await addDoc(collection(db, 'inquiries'), {
        name: formData.name,
        email: formData.email,
        message: formData.message,
        status: 'PENDING',
        createdAt: serverTimestamp()
      })

      // I-send din sa chats para sa live concierge
      await addDoc(collection(db, 'chats'), {
        sessionId,
        type: 'user',
        guestName: formData.name,
        text: chatContent,
        timestamp: serverTimestamp()
      })
      setSubmitStatus('success')
      setFormData({ name: '', email: '', message: '' })
      
      // Buksan ang Chatbot automatically
      window.dispatchEvent(new CustomEvent('toggleChat', { detail: { forceOpen: true } }))
    } catch (error) {
      console.error('Error adding document: ', error)
      setSubmitStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Function para i-update ang form data kapag may nagbago sa input
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  return (
    <section className="space-y-24">
      {/* Contact Hero Section: Unang bahagi ng Contact page */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-12 md:pt-24">
        <div className="space-y-8 md:space-y-12">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-river-gold font-black tracking-[0.4em] text-[11px] uppercase"
          >
            Get In Touch
          </motion.p>
          
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-river-dark text-4xl md:text-6xl lg:text-[120px] font-serif italic font-bold leading-[0.9]"
          >
            Begin Your <br />
            Riverfront <br />
            Journey
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="text-gray-400 text-base md:text-xl lg:text-2xl max-w-3xl leading-relaxed font-medium"
          >
            Whether you're planning a quiet retreat or a grand celebration by the water, 
            our dedicated team is here to assist in crafting your perfect experience.
          </motion.p>
        </div>
      </div>

      {/* Contact Cards Section: Dalawang card para sa Live Concierge at Visiting Hours */}
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          {/* Live Concierge Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-river-dark rounded-[30px] md:rounded-[48px] lg:rounded-[60px] p-8 md:p-12 lg:p-16 text-white space-y-8 md:space-y-10 relative overflow-hidden group"
          >
            <div className="w-14 h-14 md:w-16 md:h-16 bg-river-gold rounded-2xl flex items-center justify-center">
              <MessageSquare className="w-6 h-6 md:w-8 md:h-8 text-river-dark" />
            </div>
            
            <div className="space-y-4 md:space-y-6">
              <h3 className="text-3xl md:text-4xl lg:text-5xl font-serif italic font-bold">Live Concierge</h3>
              <p className="text-white/60 text-base md:text-lg leading-relaxed max-w-md font-medium">
                Instant assistance for your immediate booking needs and riverfront inquiries. 
                Our dedicated team is online to help you craft your perfect sanctuary escape.
              </p>
            </div>

            <div className="space-y-6 md:space-y-8">
              <button 
                onClick={() => window.dispatchEvent(new CustomEvent('toggleChat', { detail: { forceOpen: true } }))}
                className="flex items-center gap-3 text-river-gold font-black tracking-widest text-xs uppercase border-b border-river-gold/30 pb-1 hover:border-river-gold transition-all"
              >
                Start Chat <Send className="w-4 h-4" />
              </button>
              
              <div className="flex flex-wrap gap-3 md:gap-4">
                <a 
                  href="https://m.me/ricohawsplace" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="bg-white/5 border border-white/10 px-5 md:px-6 py-2 rounded-full text-[10px] font-black tracking-widest uppercase text-white/40 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
                >
                  Messenger
                </a>
                <a 
                  href="https://wa.me/639543428219" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="bg-white/5 border border-white/10 px-5 md:px-6 py-2 rounded-full text-[10px] font-black tracking-widest uppercase text-white/40 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
                >
                  Whatsapp
                </a>
              </div>
            </div>
          </motion.div>

          {/* Visiting Hours Card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-[30px] md:rounded-[48px] lg:rounded-[60px] p-8 md:p-12 lg:p-16 border border-gray-100 space-y-8 md:space-y-10 group"
          >
            <div className="w-14 h-14 md:w-16 md:h-16 bg-river-bg rounded-2xl flex items-center justify-center">
              <Clock className="w-6 h-6 md:w-8 md:h-8 text-river-gold" />
            </div>
            
            <div className="space-y-4 md:space-y-6">
              <h3 className="text-3xl md:text-4xl lg:text-5xl font-serif italic font-bold text-river-dark">Visiting Hours</h3>
              <p className="text-gray-400 text-base md:text-lg leading-relaxed max-w-md font-medium">
                Open for inquiries and tours daily from 08:00 AM to 08:00 PM. 
                Experience the serenity of the riverfront before you book your stay.
              </p>
            </div>

            <div className="space-y-6 md:space-y-8">
              <button 
                onClick={() => document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' })}
                className="flex items-center gap-3 text-river-dark font-black tracking-widest text-xs uppercase border-b border-river-dark/10 pb-1 hover:border-river-gold transition-all"
              >
                Schedule Tour <ArrowRight className="w-4 h-4" />
              </button>
              
              <div className="flex flex-wrap gap-3 md:gap-4">
                <span className="bg-gray-50 border border-gray-100 px-5 md:px-6 py-2 rounded-full text-[10px] font-black tracking-widest uppercase text-gray-400">Mon — Sun</span>
                <span className="bg-gray-50 border border-gray-100 px-5 md:px-6 py-2 rounded-full text-[10px] font-black tracking-widest uppercase text-gray-400">Holidays Open</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Form and Detailed Info Section: Contact details at form */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pb-12 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-8 md:gap-12 lg:gap-24 items-start">
          {/* Contact Details List: Listahan ng contact info */}
          <div className="space-y-6 md:space-y-8">
            {[
              { 
                icon: <Phone className="w-5 h-5 md:w-6 md:h-6" />, 
                label: "Connect via Voice", 
                value: "+63 912 345 6789",
                isLink: false
              },
              { 
                icon: <MapPin className="w-5 h-5 md:w-6 md:h-6" />, 
                label: "Visit our Riverfront Sanctuary", 
                value: "Bintalan 2, Kaligtasan, Bongabong, Oriental Mindoro",
                isLink: false
              },
              { 
                icon: <Mail className="w-5 h-5 md:w-6 md:h-6" />, 
                label: "Electronic Inquiries", 
                value: "hello@ricohawsplace.com",
                isLink: true
              }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-6 md:p-8 rounded-[30px] md:rounded-[40px] border border-gray-50 flex items-center gap-6 md:gap-8 group hover:shadow-xl hover:shadow-river-dark/5 transition-all duration-500"
              >
                <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-river-dark flex items-center justify-center flex-shrink-0 text-white group-hover:bg-river-gold transition-colors duration-500">
                  {item.icon}
                </div>
                <div className="space-y-1">
                  <p className="text-river-gold font-black tracking-[0.2em] text-[9px] uppercase opacity-70">{item.label}</p>
                  {item.isLink ? (
                    <a href={`mailto:${item.value}`} className="text-lg md:text-xl font-serif italic font-bold text-river-dark hover:text-river-gold transition-colors block">
                      {item.value}
                    </a>
                  ) : (
                    <p className="text-lg md:text-xl font-serif italic font-bold text-river-dark leading-tight">
                      {item.value}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Contact Form */}
          <motion.div
            id="contact-form"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-[30px] md:rounded-[48px] lg:rounded-[60px] p-8 md:p-12 lg:p-20 border border-gray-100 shadow-sm scroll-mt-24"
          >
            <h3 className="text-3xl md:text-4xl lg:text-5xl font-serif italic font-bold text-river-dark mb-12 md:mb-16">Compose a Message</h3>
            
            <form onSubmit={handleSubmit} className="space-y-8 md:space-y-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                <div className="space-y-4">
                  <label className="text-river-gold font-black tracking-[0.2em] text-[10px] uppercase ml-4 md:ml-6">Your Name</label>
                  <input 
                    type="text" 
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Full Name"
                    className="w-full bg-gray-50 border-none rounded-[24px] md:rounded-[32px] px-6 md:px-8 py-5 md:py-6 text-river-dark placeholder:text-gray-300 focus:ring-2 focus:ring-river-gold/20 transition-all font-medium"
                    required
                  />
                </div>
                <div className="space-y-4">
                  <label className="text-river-gold font-black tracking-[0.2em] text-[10px] uppercase ml-4 md:ml-6">Email Address</label>
                  <input 
                    type="email" 
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className="w-full bg-gray-50 border-none rounded-[24px] md:rounded-[32px] px-6 md:px-8 py-5 md:py-6 text-river-dark placeholder:text-gray-300 focus:ring-2 focus:ring-river-gold/20 transition-all font-medium"
                    required
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-river-gold font-black tracking-[0.2em] text-[10px] uppercase ml-4 md:ml-6">The Inquiry</label>
                <textarea 
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="How may we assist in your escape?"
                  rows={4}
                  className="w-full bg-gray-50 border-none rounded-[30px] md:rounded-[40px] px-6 md:px-8 py-6 md:py-8 text-river-dark placeholder:text-gray-300 focus:ring-2 focus:ring-river-gold/20 transition-all font-medium resize-none"
                  required
                ></textarea>
              </div>

              <div className="space-y-6">
                <button 
                  disabled={isSubmitting}
                  className="bg-river-dark text-white w-full py-6 md:py-8 rounded-[24px] md:rounded-[32px] font-black tracking-[0.3em] text-xs uppercase hover:bg-river-gold transition-all duration-500 shadow-lg shadow-river-dark/10 group flex items-center justify-center gap-4 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      SUBMITTING...
                    </>
                  ) : (
                    <>
                      SEND MESSAGE <Send className="w-4 h-4" />
                    </>
                  )}
                </button>

                {submitStatus === 'success' && (
                  <p className="text-green-600 font-bold text-center text-[10px] tracking-widest uppercase">
                    Your message has been sent to our Live Concierge!
                  </p>
                )}
                {submitStatus === 'error' && (
                  <p className="text-red-500 font-bold text-center text-[10px] tracking-widest uppercase">
                    Something went wrong. Please try again or contact us directly.
                  </p>
                )}
              </div>
            </form>
          </motion.div>
        </div>
      </div>

      {/* Map Section: Google Maps ng location */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pb-12 md:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative h-[400px] md:h-[500px] lg:h-[600px] rounded-[30px] md:rounded-[48px] lg:rounded-[60px] overflow-hidden border border-gray-100 shadow-2xl"
        >
          <iframe 
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3884.123456789012!2d121.4833333!3d12.7166667!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x33bc955555555555%3A0x5555555555555555!2sBintalan%2C%20Bongabong%2C%20Oriental%20Mindoro!5e0!3m2!1sen!2sph!4v1712750000000!5m2!1sen!2sph" 
            className="w-full h-full border-0"
            allowFullScreen="" 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
            title="Rico Haw's Place Location"
          ></iframe>
          
          {/* Custom Map Overlay Card: Maliit na card sa ibabaw ng map */}
          <div className="absolute top-6 left-6 md:top-10 md:left-10 bg-white/90 backdrop-blur-md p-6 md:p-8 rounded-[30px] md:rounded-[40px] shadow-2xl border border-white/20 max-w-xs md:max-w-sm hidden md:block">
            <div className="space-y-4">
              <p className="text-river-gold font-black tracking-[0.2em] text-[9px] uppercase">Sanctuary Location</p>
              <h4 className="text-xl md:text-2xl font-serif italic font-bold text-river-dark">Bintalan, Bongabong, Oriental Mindoro</h4>
              <p className="text-gray-500 text-sm leading-relaxed">
                Nestled along the pristine riverbanks of Bintalan, our sanctuary is easily accessible via the main roads of Bongabong.
              </p>
              <div className="pt-4">
                <a 
                  href="https://www.google.com/maps/search/?api=1&query=Bintalan+Bongabong+Oriental+Mindoro" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-river-dark font-black tracking-widest text-[10px] uppercase border-b border-river-dark/10 pb-1 hover:border-river-gold transition-all"
                >
                  Open in Google Maps <MapPin className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default Contact
