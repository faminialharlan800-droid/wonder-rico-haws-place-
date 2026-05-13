import React from 'react'
import { motion } from 'framer-motion'
import { Heart, ShieldCheck, Users, Waves } from 'lucide-react'

// About component: Naglalaman ng lahat ng impormasyon tungkol kay Rico Haw's Place
const About = () => {
  return (
    // Main section container na may spacing sa pagitan ng bawat bahagi
    <section className="space-y-24">
      {/* About Hero Banner: Unang bahagi ng About page na may video background */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} // Animation bago lumabas (transparent at pababa)
        animate={{ opacity: 1, y: 0 }} // Animation pag lumabas na (visible at pabalik sa original position)
        transition={{ duration: 0.8 }} // Tagal ng animation (0.8 seconds)
        className="relative h-[400px] md:h-[500px] lg:h-[600px] rounded-[30px] md:rounded-[48px] lg:rounded-[60px] overflow-hidden flex items-center justify-center text-center px-4 md:px-8"
      >
        {/* Background Image with Overlay: Image sa background na may dark overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/4.jpg.jpg" 
            alt="River background"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-river-dark/75 backdrop-blur-[1px]"></div>
        </div>

        {/* Content: Mga tekstong nakalagay sa ibabaw ng video */}
        <div className="relative z-10 space-y-6 md:space-y-10 max-w-4xl">
          
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-white text-4xl md:text-6xl lg:text-[110px] font-serif italic font-bold leading-[0.85]"
          >
            Rico Haw's <br />
            Place
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="text-white/60 italic font-serif text-base md:text-xl lg:text-2xl max-w-2xl mx-auto leading-relaxed"
          >
            "Discover a sanctuary where the river's rhythm guides the day and tranquility is the only true destination."
          </motion.p>
        </div>
      </motion.div>

      {/* Values Section: Bahagi kung saan ipinapakita ang mga core values ng resort */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <div className="text-center space-y-4 mb-12 md:mb-20">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }} // Animation pag nakikita na sa screen
            viewport={{ once: true }} // Isang beses lang gagana ang animation
            className="text-river-gold font-black tracking-[0.4em] text-[11px] uppercase"
          >
            Our Philosophy
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-river-dark text-3xl md:text-5xl lg:text-[85px] font-serif italic font-bold"
          >
            The Values We Cherish
          </motion.h2>
        </div>

        {/* Grid of value cards: 1 column sa mobile, 2 sa tablet, 4 sa desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {[
            {
              icon: <Heart className="w-6 h-6 text-river-dark" />,
              title: "Warm Hospitality",
              desc: "We treat every guest as kin, fostering a sense of belonging in our sanctuary."
            },
            {
              icon: <ShieldCheck className="w-6 h-6 text-river-dark" />,
              title: "Curated Excellence",
              desc: "From the texture of our linens to the quality of our service, excellence is our standard."
            },
            {
              icon: <Users className="w-6 h-6 text-river-dark" />,
              title: "Local Soul",
              desc: "Deeply rooted in the Bongabong community, we celebrate local craftsmanship and traditions."
            },
            {
              icon: <Waves className="w-6 h-6 text-river-dark" />,
              title: "River Stewardship",
              desc: "We are stewards of this riverfront land, committed to its preservation for generations."
            }
          ].map((value, i) => (
            // Individual value card na may hover effect
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.8 }}
              className="bg-white p-6 md:p-12 rounded-[30px] md:rounded-[48px] shadow-sm hover:shadow-2xl hover:shadow-river-dark/5 transition-all duration-500 border border-gray-50 flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 bg-[#FAF8F2] rounded-2xl flex items-center justify-center mb-6 md:mb-10">
                {value.icon}
              </div>
              <h3 className="text-xl md:text-2xl font-serif text-river-dark italic font-bold mb-4 md:mb-6">
                {value.title}
              </h3>
              <p className="text-gray-400 leading-relaxed font-medium text-sm">
                {value.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* River Heritage Section: Bahagi tungkol sa kasaysayan ng resort */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-20 items-center">
          {/* Left side: Text content */}
          <div className="space-y-6 md:space-y-10 order-2 lg:order-1">
            <motion.p
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-river-gold font-black tracking-[0.4em] text-[11px] uppercase"
            >
              River Heritage
            </motion.p>
            
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-river-dark text-3xl md:text-5xl lg:text-[85px] font-serif italic font-bold leading-[0.95]"
            >
              A Sanctuary <br />
              Born of <br />
              Streams
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-gray-500 text-base md:text-xl leading-relaxed max-w-xl font-medium"
            >
              <span className="text-river-dark font-black tracking-tight uppercase text-sm mr-2">Rico Haw's Place</span>
              began as a vision to create a sanctuary where the natural beauty of the river meets handcrafted luxury. 
              Our heritage is deeply rooted in the preservation of the landscape, ensuring that every visitor experiences 
              the raw, untamed spirit of the stream while enjoying modern comforts.
            </motion.p>
          </div>

          {/* Right side: Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="rounded-[30px] md:rounded-[48px] lg:rounded-[60px] overflow-hidden shadow-2xl order-1 lg:order-2"
          >
            <img 
              src="/4.jpg.jpg" 
              alt="River Heritage Landscape" 
              className="w-full h-full object-cover aspect-[4/3]"
            />
          </motion.div>
        </div>
      </div>

      {/* Stats Bar Section: Bahagi na nagpapakita ng mga achievements (years, guests, etc.) */}
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex flex-wrap gap-8 md:gap-12 lg:gap-24 items-center justify-center md:justify-start">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-6 md:gap-8 pl-6 md:pl-8 border-l border-river-gold/30"
          >
            <div className="space-y-1">
              <h3 className="text-3xl md:text-5xl lg:text-6xl font-serif italic font-bold text-river-dark">10+</h3>
              <p className="text-river-gold font-black tracking-[0.3em] text-[10px] uppercase opacity-60">Years of Serenity</p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="flex items-center gap-6 md:gap-8 pl-6 md:pl-8 border-l border-river-gold/30"
          >
            <div className="space-y-1">
              <h3 className="text-3xl md:text-5xl lg:text-6xl font-serif italic font-bold text-river-dark">50k+</h3>
              <p className="text-river-gold font-black tracking-[0.3em] text-[10px] uppercase opacity-60">Cherished Guests</p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Timeline Section: Bahagi na nagpapakita ng mga importanteng taon sa kasaysayan */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pb-12 md:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 lg:gap-20">
          {[
            { 
              year: "2015", 
              title: "THE FOUNDATION", 
              desc: "Started acquiring the riverfront land in Bongabong with a dream to preserve its natural beauty." 
            },
            { 
              year: "2018", 
              title: "FIRST SANCTUARY", 
              desc: "Opened our first set of 10 riverside kubos and the signature natural swimming pools fed by the river." 
            },
            { 
              year: "2024", 
              title: "LUXURY REDEFINED", 
              desc: "Expanding to 25 hectares with new riverfront lounges and world-class spa facilities." 
            }
          ].map((item, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="space-y-4 md:space-y-6"
            >
              <h3 className="text-3xl md:text-4xl lg:text-5xl font-serif italic text-river-gold opacity-80">{item.year}</h3>
              <h4 className="text-river-dark font-black tracking-widest text-sm uppercase">{item.title}</h4>
              <p className="text-gray-400 leading-relaxed font-medium">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default About
