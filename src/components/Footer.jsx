import React from 'react'
import { Link } from 'react-router-dom'
import { Waves, Facebook, Instagram, Twitter } from 'lucide-react'

// Footer component: Footer sa baba ng page
const Footer = () => {
  return (
    <footer className="bg-river-dark text-white pt-16 md:pt-24 pb-8 md:pb-12 rounded-t-[30px] md:rounded-t-[60px] mt-24">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.5fr] gap-12 md:gap-20 mb-16 md:mb-24">
          {/* Brand Column */}
          <div className="space-y-8 md:space-y-10">
            <div className="flex items-center gap-4">
              <div className="bg-river-gold/20 p-3 rounded-xl">
                <Waves className="w-8 h-8 text-river-gold" />
              </div>
              <h2 className="text-2xl md:text-3xl font-serif font-bold italic tracking-tight">RICO HAW'S PLACE</h2>
            </div>
            <p className="text-white/60 italic font-serif text-lg md:text-xl leading-relaxed max-w-sm">
              "Where nature embraces luxury. Discover your hidden sanctuary in the heart of the tropics."
            </p>
            <div className="flex gap-4">
              {[
                { Icon: Facebook, link: 'https://www.facebook.com/ricohawsplace' },
                { Icon: Instagram, link: 'https://www.instagram.com/ricohawsplace' },
                { Icon: Twitter, link: 'https://twitter.com/ricohawsplace' }
              ].map(({ Icon, link }, i) => (
                <a 
                  key={i} 
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-12 h-12 rounded-xl border border-white/10 flex items-center justify-center hover:bg-river-gold hover:border-river-gold hover:text-river-dark transition-all group"
                >
                  <Icon className="w-5 h-5 opacity-80 group-hover:opacity-100" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="space-y-8 md:space-y-10">
            <h3 className="text-river-gold font-black tracking-[0.4em] text-[11px] uppercase">Quick Links</h3>
            <nav className="flex flex-col gap-6">
              {[
                { path: '/', label: 'HOME' },
                { path: '/services', label: 'SERVICES' },
                { path: '/pricing', label: 'PRICING' },
                { path: '/about', label: 'ABOUT' },
                { path: '/contact', label: 'CONTACT' },
              ].map((item) => (
                <Link 
                  key={item.label}
                  to={item.path}
                  className="text-left font-black tracking-[0.2em] text-[13px] hover:text-river-gold transition-colors uppercase"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Inquiries Column */}
          <div className="space-y-8 md:space-y-10">
            <h3 className="text-river-gold font-black tracking-[0.4em] text-[11px] uppercase">Inquiries</h3>
            <div className="space-y-8">
              <div className="space-y-2">
                <p className="text-white/40 font-black tracking-[0.2em] text-[10px] uppercase">Location</p>
                <p className="text-white/80 font-medium leading-relaxed">
                  BINTALAN 2, KALIGTASAN<br />
                  BONGABONG ORIENTAL<br />
                  MINDORO
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-white/40 font-black tracking-[0.2em] text-[10px] uppercase">Phone</p>
                <p className="text-white/80 font-bold text-lg tracking-wider">+63 912 345 6789</p>
              </div>
              <div className="space-y-2">
                <p className="text-white/40 font-black tracking-[0.2em] text-[10px] uppercase">Email</p>
                <a href="mailto:hello@ricohawsplace.com" className="text-river-gold font-bold text-lg border-b border-river-gold/30 hover:border-river-gold transition-all inline-block">
                  hello@ricohawsplace.com
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 md:pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 md:gap-8">
          <p className="text-white/30 font-black tracking-[0.2em] text-[10px] uppercase text-center md:text-left">
            © 2026 RICO HAW'S PLACE. ALL RIGHTS RESERVED.
          </p>
          <div className="flex flex-wrap gap-6 md:gap-12 justify-center">
            <Link to="/admin" className="text-white/30 font-black tracking-[0.2em] text-[10px] uppercase hover:text-river-gold transition-colors">Admin</Link>
            <button className="text-white/30 font-black tracking-[0.2em] text-[10px] uppercase hover:text-river-gold transition-colors">Privacy Policy</button>
            <button className="text-white/30 font-black tracking-[0.2em] text-[10px] uppercase hover:text-river-gold transition-colors">Terms of Service</button>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
