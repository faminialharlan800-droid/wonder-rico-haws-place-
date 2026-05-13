import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import BookingModal from './BookingModal'

// Pricing component: Naglalaman ng lahat ng rates at packages ng resort
const Pricing = () => {
  // State para sa pag-kontrol kung bukas o sarado ang Booking Modal
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)
  // State para sa napiling package (title at price) na ipapasa sa modal
  const [selectedPackage, setSelectedPackage] = useState({ title: '', price: 0 })

  // Function na tinatawag kapag pinindot ang "Reserve Now" button
  const handleReserve = (title, price) => {
    // Kinukuha ang numeric value ng price (tinatanggal ang commas)
    setSelectedPackage({ title, price: parseInt(price.replace(/,/g, '')) })
    setIsBookingModalOpen(true)
  }

  return (
    <section className="space-y-24">
      {/* Pricing Hero Section: Ang pinaka-itaas na bahagi ng Pricing page */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-12 md:pt-24">
        <div className="space-y-8 md:space-y-12">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-river-gold font-black tracking-[0.4em] text-[11px] uppercase"
          >
            Rates & Packages
          </motion.p>
          
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-river-dark text-4xl md:text-6xl lg:text-[120px] font-serif italic font-bold leading-[0.9]"
          >
            Your Riverfront <br />
            Escape Awaits
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="text-gray-400 text-base md:text-xl lg:text-2xl max-w-3xl leading-relaxed font-medium"
          >
            Transparent pricing for an unparalleled experience. All bookings include full 
            access to our curated riverfront areas.
          </motion.p>
        </div>
      </div>

      {/* Pricing Cards Grid: Dito nakalista ang mga Daylight packages */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pb-12 md:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {[
            {
              time: "6-7 persons",
              title: " Kubo Daylight ",
              features: ["One day Access", "Riverside Cottages", "Simple Cottage"],
              price: "300",
              image: "/9.jpg.jpg"
            },
            {
              time: "6-7 persons",
              title: "Kubo Daylight",
              features: ["One day Access", "Riverside Cottage", "Simple Cottage"],
              price: "300",
              image: "/13.jpg.jpg"
            },
            {
              time: "6-7 persons",
              title: "Kubo Daylight",
              features: ["One day Access", "Simple Cottage"],
              price: "300",
              image: "/11.jpg.jpg"
            }
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.8 }}
              className="bg-white rounded-[30px] md:rounded-[48px] lg:rounded-[60px] overflow-hidden border border-gray-100 flex flex-col justify-between hover:shadow-2xl hover:shadow-river-dark/5 transition-all duration-500"
            >
              {/* Image Section: Litrato ng bawat package */}
              <div className="h-56 md:h-72 overflow-hidden relative group">
                <img 
                  src={item.image} 
                  alt={item.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute top-6 left-6 md:top-8 md:left-8">
                  <span className="bg-white/90 backdrop-blur-md text-river-dark px-3 md:px-4 py-2 rounded-full text-[9px] font-black tracking-widest uppercase shadow-xl">
                    {item.time}
                  </span>
                </div>
              </div>

              <div className="p-6 md:p-10 lg:p-12 flex flex-col justify-between flex-1 space-y-8 md:space-y-10">
                <div className="space-y-8 md:space-y-10">
                  <div className="space-y-4">
                    <h3 className="text-3xl md:text-4xl lg:text-5xl font-serif italic font-bold text-river-dark">{item.title}</h3>
                  </div>

                  {/* Features List: Listahan ng mga kasama sa package */}
                  <ul className="space-y-4 md:space-y-6">
                    {item.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-3 md:gap-4 text-gray-400 font-medium">
                        <div className="w-1.5 h-1.5 rounded-full bg-river-gold" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-6 md:space-y-8 pt-6 md:pt-8 border-t border-gray-50">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl md:text-4xl lg:text-5xl font-serif italic font-bold text-river-dark">₱{item.price}</span>
                  </div>
                  <button 
                    onClick={() => handleReserve(item.title, item.price)}
                    className="w-full bg-river-dark text-white py-5 md:py-6 rounded-[24px] md:rounded-[32px] font-black tracking-[0.3em] text-[10px] uppercase hover:bg-river-gold transition-all duration-500 shadow-lg shadow-river-dark/5"
                  >
                    Reserve Now
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Kubo Rates Section: Para sa mga Private Kubo rentals */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pb-12 md:pb-24">
        <div className="text-center space-y-4 mb-12 md:mb-20">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-river-gold font-black tracking-[0.4em] text-[11px] uppercase"
          >
            Sanctuary Rentals
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-river-dark text-3xl md:text-5xl lg:text-[85px] font-serif italic font-bold"
          >
            Private Kubo Rates
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {[
            {
              capacity: "UP TO 9 GUESTS",
              title: "Private Kubo",
              features: ["Natural Ventilation", "Artisan Furniture"],
              price: "500",
              titleStyle: "text-river-dark uppercase tracking-tight",
              image: "/7.jpg.jpg"
            },
            {
              capacity: "UP TO 9 GUESTS",
              title: "Private Kubo",
              features: ["Natural Ventilation", "Artisan Furniture"],
              price: "500",
              titleStyle: "text-river-dark uppercase tracking-tight",
              image: "/8.jpg.jpg"
            },
            {
              capacity: "UP TO 9 GUESTS",
              title: "Private Kubo",
              features: ["Natural Ventilation", "Artisan Furniture"],
              price: "500",
              titleStyle: "text-river-dark uppercase tracking-tight",
              image: "/10.jpg.jpg"
            }
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.8 }}
              className="bg-white rounded-[30px] md:rounded-[48px] lg:rounded-[60px] overflow-hidden border border-gray-100 flex flex-col justify-between hover:shadow-2xl hover:shadow-river-dark/5 transition-all duration-500"
            >
              {/* Image Section */}
              <div className="h-52 md:h-64 overflow-hidden relative group">
                <img 
                  src={item.image} 
                  alt={item.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute top-6 left-6 md:top-8 md:left-8">
                  <span className="bg-white/90 backdrop-blur-md text-river-dark px-3 md:px-4 py-2 rounded-full text-[9px] font-black tracking-widest uppercase shadow-xl">
                    {item.capacity}
                  </span>
                </div>
              </div>

              <div className="p-6 md:p-10 lg:p-12 flex flex-col justify-between flex-1 space-y-8 md:space-y-10">
                <div className="space-y-8 md:space-y-10">
                  <div className="space-y-4">
                    <h3 className={`text-3xl md:text-4xl lg:text-5xl font-serif italic font-bold ${item.titleStyle || 'text-river-dark'}`}>{item.title}</h3>
                  </div>

                  <ul className="space-y-4 md:space-y-6">
                    {item.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-3 md:gap-4 text-gray-400 font-medium">
                        <div className="w-1.5 h-1.5 rounded-full bg-river-gold" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-6 md:space-y-8 pt-6 md:pt-8 border-t border-gray-50">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl md:text-4xl lg:text-5xl font-serif italic font-bold text-river-dark">₱{item.price}</span>
                  </div>
                  <button 
                    onClick={() => handleReserve(item.title, item.price)}
                    className="w-full bg-river-dark text-white py-5 md:py-6 rounded-[24px] md:rounded-[32px] font-black tracking-[0.3em] text-[10px] uppercase hover:bg-river-gold transition-all duration-500 shadow-lg shadow-river-dark/5"
                  >
                    Reserve Now
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Overnight Sanctuary Section: Para sa mga Overnight stays at Suites */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pb-12 md:pb-24">
        <div className="text-center space-y-4 mb-12 md:mb-20">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-river-gold font-black tracking-[0.4em] text-[11px] uppercase"
          >
            Overnight Sanctuary
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-river-dark text-3xl md:text-5xl lg:text-[85px] font-serif italic font-bold"
          >
            Exclusive Suites
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
          {[
            {
              subtitle: "PERFECT FOR FAMILY",
              title: "Serenity Suite",
              features: ["River Side", "4 Table", "25 Chair"],
              price: "2,000",
              image: "/6.jpg.jpg"
            },
            {
              subtitle: "PERFECT FOR FAMILY",
              title: "Private Cabin for Family",
              features: ["Aircon", "1 Videoke", "Bed", "2 Room"],
              price: "4,500",
              image: "/12.jpg.jpg"
            }
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.8 }}
              className="bg-white rounded-[30px] md:rounded-[48px] lg:rounded-[60px] overflow-hidden border border-gray-100 flex flex-col hover:shadow-2xl hover:shadow-river-dark/5 transition-all duration-500"
            >
              {/* Image Section */}
              <div className="h-64 md:h-80 overflow-hidden relative group">
                <img 
                  src={item.image} 
                  alt={item.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                <div className="absolute top-6 left-6 md:top-8 md:left-8">
                  <span className="bg-white/90 backdrop-blur-md text-river-dark px-3 md:px-4 py-2 rounded-full text-[9px] font-black tracking-widest uppercase shadow-xl">
                    {item.subtitle}
                  </span>
                </div>
              </div>

              <div className="p-6 md:p-10 lg:p-12 flex flex-col md:flex-row justify-between gap-8 md:gap-12">
                <div className="space-y-8 md:space-y-10 flex-1">
                  <div className="space-y-4">
                    <h3 className="text-3xl md:text-4xl lg:text-5xl font-serif italic font-bold text-river-dark">{item.title}</h3>
                  </div>

                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 md:gap-x-8 gap-y-4 md:gap-y-6">
                    {item.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-3 md:gap-4 text-gray-400 font-medium text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-river-gold" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col justify-center items-center lg:items-end space-y-6 md:space-y-8 min-w-[180px] md:min-w-[200px]">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl md:text-4xl lg:text-5xl font-serif italic font-bold text-river-dark">₱{item.price}</span>
                  </div>
                  <button 
                    onClick={() => handleReserve(item.title, item.price)}
                    className="w-full bg-river-dark text-white py-5 md:py-6 px-8 md:px-10 rounded-[24px] md:rounded-[32px] font-black tracking-[0.3em] text-[10px] uppercase hover:bg-river-gold transition-all duration-500 shadow-lg shadow-river-dark/5"
                  >
                    Reserve Now
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Booking Modal: Ang form na lumalabas kapag magre-reserve ang guest */}
      <AnimatePresence>
        {isBookingModalOpen && (
          <BookingModal 
            isOpen={isBookingModalOpen} 
            onClose={() => setIsBookingModalOpen(false)} 
            selectedPackage={selectedPackage}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

export default Pricing
