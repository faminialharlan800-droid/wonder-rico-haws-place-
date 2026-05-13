import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import emailjs from '@emailjs/browser'
import { LayoutDashboard, ClipboardList, TrendingUp, Settings, LogOut, Search, X, User, ShieldCheck, DollarSign, Users, Printer, Activity, PieChart, Save, RotateCcw, Image, Upload, Trash2, Mail, LogIn, CheckCircle2, FileText, History, Filter, Download, Calendar as CalendarIcon, Bell, AlertTriangle, Info } from 'lucide-react'
import { db } from '../firebase'
import { collection, query, orderBy, onSnapshot, deleteDoc, doc, updateDoc, where, limit, setDoc, addDoc, serverTimestamp } from 'firebase/firestore'

// Pangunahing Dashboard component para sa Admin at Staff
const AdminDashboard = ({ onLogout, userRole = 'ADMIN' }) => {
  const navigate = useNavigate()
  
  // State para sa aktibong tab (Overview, Bookings, etc.)
  const [activeTab, setActiveTab] = useState(userRole === 'STAFF' ? 'BOOKINGS' : 'OVERVIEW')
  const [reportFilter, setReportFilter] = useState('ALL')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
  // State para sa mga advanced filters tulay ng date range at package type
  const [dateRange, setDateRange] = useState({ start: '', end: '' })
  const [packageFilter, setPackageFilter] = useState('ALL')
  const [guestTypeFilter, setGuestTypeFilter] = useState('ALL')
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  
  // Search Query State para sa global search sa lahat ng tables
  const [searchQuery, setSearchQuery] = useState('')

  // Data states para sa Firebase collections
  const [inquiries, setInquiries] = useState([])
  const [bookings, setBookings] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [loading, setLoading] = useState(true)

  // State para sa mga automated alerts at notification panel
  const [notifications, setNotifications] = useState([])
  const [showNotifications, setShowNotifications] = useState(false)

  // Helper function para mag-log ng bawat action na ginagawa ng admin sa system
  const logAuditAction = async (action, details) => {
    try {
      await addDoc(collection(db, 'audit_logs'), {
        action,
        details,
        role: userRole,
        adminName: 'Rico Admin', // Can be dynamic if we have user names
        timestamp: serverTimestamp()
      })
    } catch (err) {
      console.error("Error saving audit log:", err)
    }
  }

  useEffect(() => {
    // Fetch Audit Logs (Admin only)
    if (userRole === 'ADMIN') {
      const sampleAuditLogs = [
        {
          id: 'sample1',
          action: 'DASHBOARD_ACCESS',
          details: 'Admin entered dashboard as ADMIN',
          role: 'ADMIN',
          adminName: 'Rico Admin',
          timestamp: new Date()
        },
        {
          id: 'sample2',
          action: 'STATUS_UPDATE',
          details: 'Updated booking ID: test123 to CONFIRMED',
          role: 'ADMIN',
          adminName: 'Rico Admin',
          timestamp: new Date(Date.now() - 3600000)
        },
        {
          id: 'sample3',
          action: 'SEND_RECEIPT',
          details: 'Opened Gmail to send receipt to: juan@example.com (Ref: RH-12345678)',
          role: 'ADMIN',
          adminName: 'Rico Admin',
          timestamp: new Date(Date.now() - 7200000)
        }
      ]
      
      const qLogs = query(collection(db, 'audit_logs'), orderBy('timestamp', 'desc'), limit(100))
      const unsubscribeLogs = onSnapshot(qLogs, (snapshot) => {
        const docs = []
        snapshot.forEach((doc) => docs.push({ id: doc.id, ...doc.data() }))
        if (docs.length > 0) {
          setAuditLogs(docs)
        } else {
          setAuditLogs(sampleAuditLogs)
        }
      }, (error) => {
        console.log("Firestore audit logs permission error, using sample logs")
        setAuditLogs(sampleAuditLogs)
      })
      return () => unsubscribeLogs()
    }
  }, [userRole])
  const [emailSettings, setEmailSettings] = useState({
    serviceId: '',
    templateId: '',
    publicKey: ''
  })

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'emailjs'), (docSnap) => {
      if (docSnap.exists()) {
        setEmailSettings(docSnap.data())
      }
    }, (error) => {
      console.log("Firestore email settings permission error, using default settings")
    })
    return () => unsub()
  }, [])

  // Listener para sa admin status (online/offline)
  useEffect(() => {
    const adminStatusRef = doc(db, 'admin', 'status')
    setDoc(adminStatusRef, { online: true, lastActive: serverTimestamp() }, { merge: true })
      .catch(err => console.log("Firestore admin status set error, skipping"))
    
    // Pag-log ng pagpasok ng admin sa dashboard
    logAuditAction('DASHBOARD_ACCESS', `Admin entered dashboard as ${userRole}`)

    // Kapag umalis o sinarado ang tab, magiging offline ang status
    return () => {
      setDoc(adminStatusRef, { online: false, lastActive: serverTimestamp() }, { merge: true })
        .catch(err => console.log("Firestore admin status set error, skipping"))
    }
  }, [])

  // Listener para sa mga Inquiries, Bookings, at Chat sessions mula sa Firestore
  useEffect(() => {
    // Test data para sa mga bookings kung walang laman ang Firestore
    const testBookings = [
      {
        id: 'test123',
        referenceNumber: 'RH-12345678',
        name: 'Juan Dela Cruz',
        email: 'juan@example.com',
        checkIn: '2026-05-15',
        checkInTime: '08:00',
        checkOut: '2026-05-16',
        checkOutTime: '17:00',
        package: 'Kubo Daylight',
        totalAmount: 300,
        status: 'PENDING',
        guests: { adults: 2, children: 0, seniors: 0, pwds: 0 },
        totalGuests: 2,
        createdAt: new Date()
      },
      {
        id: 'test456',
        referenceNumber: 'RH-87654321',
        name: 'Maria Santos',
        email: 'maria@example.com',
        checkIn: '2026-05-20',
        checkInTime: '10:00',
        checkOut: '2026-05-21',
        checkOutTime: '18:00',
        package: 'Private Kubo',
        totalAmount: 500,
        status: 'CONFIRMED',
        guests: { adults: 3, children: 1, seniors: 1, pwds: 0 },
        totalGuests: 5,
        createdAt: new Date(Date.now() - 86400000)
      }
    ]

    // Pag-fetch ng mga Inquiries (mga mensahe mula sa Contact form)
    const qInquiries = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'))
    const unsubscribeInquiries = onSnapshot(qInquiries, (snapshot) => {
      const docs = []
      snapshot.forEach((doc) => docs.push({ id: doc.id, ...doc.data() }))
      setInquiries(docs)
    }, (error) => {
      console.log("Firestore inquiries permission error, using empty inquiries")
      setInquiries([])
    })

    // Load bookings from localStorage first (mga bookings from the booking form)
    const localBookings = JSON.parse(localStorage.getItem('ricoBookings') || '[]')
    
    // Pag-fetch ng mga Bookings (mga reservation ng guests)
    const qBookings = query(collection(db, 'bookings'), orderBy('checkIn', 'asc'))
    const unsubscribeBookings = onSnapshot(qBookings, (snapshot) => {
      const docs = []
      snapshot.forEach((doc) => docs.push({ id: doc.id, ...doc.data() }))
      
      // Combine Firestore bookings and localStorage bookings
      const realBookings = [...localBookings, ...docs]
      
      // Only include test bookings if there are no real bookings
      const allBookings = realBookings.length > 0 ? realBookings : testBookings
      
      // Remove duplicates by id
      const uniqueBookings = Array.from(new Map(allBookings.map(b => [b.id, b])).values())
      
      setBookings(uniqueBookings)
      setLoading(false)
    }, (error) => {
      // Kung may error sa Firestore (permission issues), gamitin ang localStorage + test data
      console.log("Firestore bookings permission error, using localStorage + test data")
      const allBookings = localBookings.length > 0 ? localBookings : testBookings
      setBookings(allBookings)
      setLoading(false)
    })

    // Cleanup
    return () => {
      unsubscribeInquiries()
      unsubscribeBookings()
    }
  }, [])

  // Logic para sa Automated Notifications (Double Booking, New Reservation, Cancellations)
  useEffect(() => {
    const alerts = []
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
    
    // 1. Double-bookings Detection: Tinitignan kung may dalawang guest sa parehong package at nag-o-overlap ang dates
    bookings.forEach((b1, i) => {
      bookings.forEach((b2, j) => {
        if (i >= j) return
        if (b1.package === b2.package && b1.status !== 'CANCELLED' && b2.status !== 'CANCELLED') {
          const overlap = (b1.checkIn <= b2.checkOut) && (b1.checkOut >= b2.checkIn)
          if (overlap) {
            alerts.push({
              id: `double-${b1.id}-${b2.id}`,
              type: 'DOUBLE_BOOKING',
              title: 'Double Booking!',
              message: `Conflict: ${b1.name} & ${b2.name} on ${b1.package}`,
              timestamp: new Date(),
              priority: 'high',
              targetTab: 'BOOKINGS',
              searchValue: b1.id.slice(-6) // Gamitin ang huling 6 characters para sa mabilis na search
            })
          }
        }
      })
    })

    // 2. New/Last-minute Bookings: Nag-a-alert kapag may bagong booking sa huling 24 oras
    bookings.forEach(b => {
      const created = b.createdAt?.toDate?.() || new Date(b.createdAt)
      if (created > oneDayAgo) {
        alerts.push({
          id: `new-${b.id}`,
          type: 'NEW_BOOKING',
          title: 'New Reservation',
          message: `${b.name} booked ${b.package}`,
          timestamp: created,
          priority: 'medium',
          targetTab: 'BOOKINGS',
          searchValue: b.id.slice(-6)
        })
      }
    })

    // 3. Status Changes & Cancellations: Tinitignan ang audit logs para sa mga binurang records
    auditLogs.forEach(log => {
      const logDate = log.timestamp?.toDate?.() || new Date(log.timestamp)
      if (logDate > oneDayAgo) {
        if (log.action === 'DELETE_RECORD') {
          const recordId = log.details.split(': ')[1] || ''
          alerts.push({
            id: `del-${log.id}`,
            type: 'CANCELLATION',
            title: 'Booking Removed',
            message: log.details,
            timestamp: logDate,
            priority: 'high',
            targetTab: 'AUDIT LOGS',
            searchValue: recordId
          })
        } else if (log.action === 'STATUS_UPDATE') {
          const recordId = log.details.split('ID: ')[1]?.split(' to ')[0] || ''
          alerts.push({
            id: `stat-${log.id}`,
            type: 'UPDATE',
            title: 'Status Change',
            message: log.details,
            timestamp: logDate,
            priority: 'low',
            targetTab: 'BOOKINGS',
            searchValue: recordId
          })
        }
      }
    })

    // I-sort ang alerts para ang pinakabago ang nasa itaas
    setNotifications(alerts.sort((a, b) => b.timestamp - a.timestamp).slice(0, 10))
  }, [bookings, auditLogs])

  // Availability Bar Logic: Kinakalkula ang occupancy para sa susunod na 14 na araw
  const getNext14Days = () => {
    const days = []
    for (let i = 0; i < 14; i++) {
      const d = new Date()
      d.setDate(d.getDate() + i)
      days.push({
        date: d.toISOString().split('T')[0],
        label: d.toLocaleDateString('en-PH', { weekday: 'short', day: 'numeric' }),
        isToday: i === 0
      })
    }
    return days
  }

  // Pinoproseso ang availability data base sa dami ng bookings kada araw
  const availabilityData = getNext14Days().map(day => {
    const activeOnDay = bookings.filter(b => 
      b.status !== 'CANCELLED' && 
      b.checkIn <= day.date && 
      b.checkOut >= day.date
    )
    
    const count = activeOnDay.length
    let status = 'AVAILABLE'
    let color = 'bg-emerald-500'
    let opacity = 'opacity-20'
    
    // Basehan ng status ng occupancy (5 bookings = Full)
    if (count >= 5) { status = 'FULLY BOOKED'; color = 'bg-red-500'; opacity = 'opacity-100' }
    else if (count >= 3) { status = 'BUSY'; color = 'bg-orange-500'; opacity = 'opacity-70' }
    else if (count > 0) { status = 'PARTIAL'; color = 'bg-[#C1A461]'; opacity = 'opacity-40' }

    return { ...day, count, status, color, opacity, bookings: activeOnDay }
  })



  // Helper para makuha ang tamang petsa sa local timezone
  const getLocalDate = () => {
    const now = new Date()
    const offset = now.getTimezoneOffset()
    const localDate = new Date(now.getTime() - (offset * 60 * 1000))
    return localDate.toISOString().split('T')[0]
  }

  const today = getLocalDate()
  
  // I-filter ang mga bookings na kailangang i-check in ngayong araw
  const checkInsToday = bookings.filter(b => 
    (b.checkIn <= today) && 
    (b.status === 'CONFIRMED' || b.status === 'PENDING')
  )
  
  // I-filter ang mga bookings na kasalukuyang naka-check in
  const checkOutsToday = bookings.filter(b => 
    b.status === 'CHECKED IN'
  )

  // Analytics: Pag-calculate ng revenue at statistics para sa charts
  const getLast7Days = () => {
    const days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      days.push(d.toISOString().split('T')[0])
    }
    return days
  }

  const last7Days = getLast7Days()
  
  // Pag-calculate ng kabuuang kita bawat araw sa nakalipas na 7 araw
  const revenueData = last7Days.map(day => {
    const dayBookings = bookings.filter(b => {
      const bDate = b.createdAt?.toDate?.() || new Date(b.createdAt)
      return bDate.toISOString().split('T')[0] === day
    })
    return dayBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0)
  })

  const maxRevenue = Math.max(...revenueData, 1000)

  // Pag-calculate kung aling mga packages ang pinakasikat
  const packageDistribution = bookings.reduce((acc, b) => {
    const pkg = b.package || 'Other'
    acc[pkg] = (acc[pkg] || 0) + 1
    return acc
  }, {})

  const sortedPackages = Object.entries(packageDistribution)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)

  const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0)
  const avgBasketValue = bookings.length > 0 ? Math.round(totalRevenue / bookings.length) : 0

  // Calculate Peak Occupancy Day
  const getPeakOccupancyDay = () => {
    if (bookings.length === 0) return "No Data"
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    const dayCounts = bookings.reduce((acc, b) => {
      const day = new Date(b.checkIn).getDay()
      acc[day] = (acc[day] || 0) + 1
      return acc
    }, {})
    const peakDayIndex = Object.keys(dayCounts).reduce((a, b) => dayCounts[a] > dayCounts[b] ? a : b)
    return days[peakDayIndex]
  }

  // Calculate Retention Rate (Return Guests)
  const getRetentionRate = () => {
    if (bookings.length === 0) return "0%"
    const emails = bookings.map(b => b.email.toLowerCase())
    const uniqueEmails = new Set(emails)
    const returnGuests = emails.length - uniqueEmails.size
    const rate = (returnGuests / emails.length) * 100
    return `${rate.toFixed(1)}%`
  }

  const peakDay = getPeakOccupancyDay()
  const retentionRate = getRetentionRate()

  const handleDelete = async (id, collectionName = 'inquiries') => {
    if (userRole !== 'ADMIN') {
      alert("Only Admins can delete records.")
      return
    }

    if (window.confirm(`Are you sure you want to delete this ${collectionName.slice(0, -1)}?`)) {
      // Update localStorage too!
      if (collectionName === 'bookings') {
        const localBookings = JSON.parse(localStorage.getItem('ricoBookings') || '[]')
        const updatedLocalBookings = localBookings.filter(b => b.id !== id)
        localStorage.setItem('ricoBookings', JSON.stringify(updatedLocalBookings))
        // Update state immediately
        setBookings(prev => prev.filter(b => b.id !== id))
      }

      try {
        await deleteDoc(doc(db, collectionName, id))
        logAuditAction('DELETE_RECORD', `Deleted ${collectionName.slice(0, -1)} ID: ${id}`)
      } catch (error) {
        console.error("Error deleting document: ", error)
      }
    }
  }

  // Function para i-filter ang data base sa iba't ibang criteria tulad ng petsa, package, at search query
  const getFilteredData = (dataSource) => {
    let filtered = dataSource
    
    // 1. Basic Report Filters (Daily, Weekly, Monthly, Yearly)
    if (reportFilter !== 'ALL') {
      const now = new Date()
      const todayStr = now.toISOString().split('T')[0]
      
      filtered = filtered.filter(item => {
        const itemDate = item.createdAt?.toDate?.() || new Date(item.createdAt || item.checkIn)
        const itemDateStr = itemDate.toISOString().split('T')[0]
        
        if (reportFilter === 'DAILY REPORT') return itemDateStr === todayStr
        
        if (reportFilter === 'WEEKLY REPORT') {
          const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          return itemDate >= lastWeek
        }
        
        if (reportFilter === 'MONTHLY REPORT') {
          return itemDate.getMonth() === now.getMonth() && itemDate.getFullYear() === now.getFullYear()
        }
        
        if (reportFilter === 'YEARLY REPORT') {
          return itemDate.getFullYear() === now.getFullYear()
        }
        
        return true
      })
    }

    // 2. Advanced Date Range Filter: Pag-filter base sa piniling Start at End dates
    if (dateRange.start || dateRange.end) {
      filtered = filtered.filter(item => {
        const itemDate = item.createdAt?.toDate?.() || new Date(item.createdAt || item.checkIn)
        const itemDateStr = itemDate.toISOString().split('T')[0]
        
        if (dateRange.start && itemDateStr < dateRange.start) return false
        if (dateRange.end && itemDateStr > dateRange.end) return false
        return true
      })
    }

    // 3. Package Filter: Para sa mga bookings lang (halimbawa: Kubo Daylight lang)
    if (packageFilter !== 'ALL') {
      filtered = filtered.filter(item => item.package === packageFilter)
    }

    // 5. Global Search Filter: Tinitignan kung tugma ang search query sa pangalan, email, o ID
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim()
      filtered = filtered.filter(item => {
        const guestName = (item.name || '').toLowerCase()
        const guestEmail = (item.email || '').toLowerCase()
        const packageName = (item.package || '').toLowerCase()
        const refId = item.id ? item.id.toLowerCase() : ''
        const receiptNo = item.id ? `rh-${item.id.slice(-6)}`.toLowerCase() : ''
        
        return guestName.includes(query) || 
               guestEmail.includes(query) || 
               packageName.includes(query) || 
               refId.includes(query) || 
               receiptNo.includes(query)
      })
    }

    return filtered
  }

  // Function para baguhin ang status ng inquiry o booking (halimbawa: PENDING -> CONFIRMED)
  const handleStatusChange = async (id, currentStatus, collectionName = 'inquiries') => {
    if (userRole === 'ACCOUNTANT') {
      alert("Accountants cannot change record status.")
      return
    }

    let nextStatus = 'PENDING'
    
    if (collectionName === 'inquiries') {
      // Para sa Inquiries: PENDING -> CONTACTED
      nextStatus = currentStatus === 'PENDING' ? 'CONTACTED' : 'PENDING'
    } else if (collectionName === 'bookings') {
      // Booking Workflow: PENDING -> CONFIRMED -> CHECKED IN -> COMPLETED
      if (currentStatus === 'PENDING') nextStatus = 'CONFIRMED'
      else if (currentStatus === 'CONFIRMED') nextStatus = 'CHECKED IN'
      else if (currentStatus === 'CHECKED IN') nextStatus = 'COMPLETED'
      else nextStatus = 'CONFIRMED' // Fallback
    }

    // Update localStorage too!
    if (collectionName === 'bookings') {
      const localBookings = JSON.parse(localStorage.getItem('ricoBookings') || '[]')
      const updatedLocalBookings = localBookings.map(b => {
        if (b.id === id) {
          return { ...b, status: nextStatus }
        }
        return b
      })
      localStorage.setItem('ricoBookings', JSON.stringify(updatedLocalBookings))
      // Update state immediately
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: nextStatus } : b))
    }

    try {
      await updateDoc(doc(db, collectionName, id), {
        status: nextStatus
      })
      logAuditAction('STATUS_UPDATE', `Updated ${collectionName.slice(0, -1)} ID: ${id} to ${nextStatus}`)
    } catch (error) {
      console.error("Error updating status in Firestore: ", error)
    }
  }

  // Function para mag-send ng official receipt sa email ng guest gamit ang Gmail URL
  const handleSendReceipt = (booking) => {
    const receiptNo = booking.referenceNumber || `RH-${booking.id.slice(-6).toUpperCase()}`
    const subject = encodeURIComponent(`Official Receipt - ${receiptNo} - Rico Haw's Place`)
    
    // Body ng email na may Tagalog greeting at complete booking details
    const body = encodeURIComponent(`
Mabuhay ${booking.name}!

Narito ang iyong official receipt para sa iyong reservation sa Rico Haw's Place:

-------------------------------------------
RESORT RESERVATION RECEIPT
-------------------------------------------
Reference Number: ${receiptNo}
Guest Name: ${booking.name}
Package: ${booking.package}
Check-in: ${booking.checkIn} (${booking.checkInTime})
Check-out: ${booking.checkOut} (${booking.checkOutTime})
Total Amount: ₱${booking.totalAmount?.toLocaleString()}
Status: ${booking.status}
-------------------------------------------

Salamat sa pagpili sa aming sanctuary. See you soon!

Best regards,
Rico Admin
Rico Haw's Place
    `.trim())

    // Pag-open ng Gmail compose window sa bagong tab
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${booking.email}&su=${subject}&body=${body}`
    window.open(gmailUrl, '_blank')
    logAuditAction('SEND_RECEIPT', `Opened Gmail to send receipt to: ${booking.email} (Ref: ${receiptNo})`)
  }

  // Function para i-save ang EmailJS settings sa Firestore
  const handleSaveSettings = async (e) => {
    e.preventDefault()
    try {
      await setDoc(doc(db, 'settings', 'emailjs'), emailSettings)
      alert("Settings saved successfully!")
    } catch (error) {
      console.error("Error saving settings:", error)
      alert("Failed to save settings.")
    }
  }

  const handleExportCSV = (dataSource, fileName) => {
    const data = getFilteredData(dataSource)
    if (data.length === 0) {
      alert("No data to export.")
      return
    }

    const headers = Object.keys(data[0]).filter(h => h !== 'id' && h !== 'createdAt').join(',')
    const rows = data.map(item => {
      return Object.entries(item)
        .filter(([key]) => key !== 'id' && key !== 'createdAt')
        .map(([, value]) => {
          const str = String(value).replace(/,/g, ';') // Avoid CSV issues
          return `"${str}"`
        }).join(',')
    })

    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n")
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `${fileName}_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    logAuditAction('EXPORT_REPORT', `Exported ${fileName} to CSV/Excel`)
  }

  const handlePrintReport = (type) => {
    const reportTitle = `${type} - ${new Date().toLocaleDateString()}`
    const printWindow = window.open('', '_blank')
    
    // Filter logic based on type and current context (Bookings or Inquiries)
    const isBookingReport = activeTab === 'BOOKINGS' || activeTab === 'OVERVIEW'
    const dataSource = isBookingReport ? bookings : inquiries
    const now = new Date()
    const todayStr = now.toISOString().split('T')[0]
    
    let filteredData = []
    
    if (type === 'DAILY REPORT') {
      filteredData = dataSource.filter(item => {
        const itemDate = item.createdAt?.toDate?.() || new Date(item.createdAt || item.checkIn)
        return itemDate.toISOString().split('T')[0] === todayStr
      })
    } else if (type === 'WEEKLY REPORT') {
      const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      filteredData = dataSource.filter(item => {
        const itemDate = item.createdAt?.toDate?.() || new Date(item.createdAt || item.checkIn)
        return itemDate >= lastWeek
      })
    } else if (type === 'MONTHLY REPORT') {
      const currentMonth = now.getMonth()
      const currentYear = now.getFullYear()
      filteredData = dataSource.filter(item => {
        const itemDate = item.createdAt?.toDate?.() || new Date(item.createdAt || item.checkIn)
        return itemDate.getMonth() === currentMonth && itemDate.getFullYear() === currentYear
      })
    } else { // YEARLY
      const currentYear = now.getFullYear()
      filteredData = dataSource.filter(item => {
        const itemDate = item.createdAt?.toDate?.() || new Date(item.createdAt || item.checkIn)
        return itemDate.getFullYear() === currentYear
      })
    }

    const reportTypeLabel = isBookingReport ? 'BOOKINGS' : 'INQUIRIES'

    const content = `
      <html>
        <head>
          <title>Rico Haw's Place - ${type}</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #1B2E26; }
            .header { text-align: center; border-bottom: 2px solid #C1A461; padding-bottom: 30px; margin-bottom: 40px; }
            .header h1 { font-family: serif; font-style: italic; font-size: 32px; margin: 0; }
            .header p { text-transform: uppercase; letter-spacing: 0.3em; font-size: 10px; color: #C1A461; font-weight: bold; margin-top: 10px; }
            .meta { display: flex; justify-content: space-between; margin-bottom: 30px; font-size: 12px; font-weight: bold; }
            table { width: 100%; border-collapse: collapse; }
            th { background: #FAF8F2; text-align: left; padding: 15px; font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; border-bottom: 2px solid #eee; }
            td { padding: 15px; font-size: 12px; border-bottom: 1px solid #f5f5f5; }
            .footer { margin-top: 60px; text-align: center; font-size: 10px; color: #A1A1A1; border-top: 1px solid #eee; padding-top: 20px; }
            .status { font-weight: bold; font-size: 10px; padding: 4px 10px; rounded-radius: 20px; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Rico Haw's Place</h1>
            <p>Sanctuary Management System - ${type}</p>
          </div>
          <div class="meta">
            <span>REPORT TYPE: ${reportTypeLabel}</span>
            <span>GENERATED: ${new Date().toLocaleString()}</span>
            <span>RECORDS: ${filteredData.length}</span>
          </div>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Guest Name</th>
                ${isBookingReport ? '<th>Package</th><th>Check In</th><th>Check Out</th><th>Total Amount</th>' : '<th>Email</th><th>Message</th>'}
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${filteredData.map(item => `
                <tr>
                  <td>${(item.createdAt?.toDate?.() || new Date(item.createdAt || item.checkIn)).toLocaleDateString()}</td>
                  <td>${item.name}</td>
                  ${isBookingReport 
                    ? `<td>${item.package || 'N/A'}</td>
                       <td>${item.checkIn} ${item.checkInTime ? `(${item.checkInTime})` : ''}</td>
                       <td>${item.checkOut} ${item.checkOutTime ? `(${item.checkOutTime})` : ''}</td>
                       <td>₱${(item.totalAmount || 0).toLocaleString()}</td>` 
                    : `<td>${item.email}</td><td>${item.message || 'No message'}</td>`
                  }
                  <td><span class="status">${item.status || 'CONFIRMED'}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          ${isBookingReport ? `
            <div style="margin-top: 30px; text-align: right; font-size: 18px; font-weight: bold;">
              TOTAL REVENUE: ₱${filteredData.reduce((sum, item) => sum + (item.totalAmount || 0), 0).toLocaleString()}
            </div>
          ` : ''}
          <div class="footer">
            OFFICIAL BUSINESS REPORT - CONFIDENTIAL<br>
            © ${new Date().getFullYear()} RICO HAW'S PLACE
          </div>
          <script>
            window.onload = () => {
              window.print();
              setTimeout(() => window.close(), 500);
            };
          </script>
        </body>
      </html>
    `
    printWindow.document.write(content)
    printWindow.document.close()
  }

  const navItems = [
    { icon: <LayoutDashboard />, label: "OVERVIEW", roles: ['ADMIN', 'ACCOUNTANT'] },
    { icon: <ClipboardList />, label: "BOOKINGS", roles: ['ADMIN', 'STAFF', 'ACCOUNTANT'] },
    { icon: <Mail />, label: "INQUIRIES", roles: ['ADMIN', 'STAFF'] },
    { icon: <LogIn className="w-5 h-5" />, label: "FOR CHECK IN", roles: ['ADMIN', 'STAFF'] },
    { icon: <CheckCircle2 className="w-5 h-5" />, label: "FOR CHECK OUT", roles: ['ADMIN', 'STAFF'] },
    { icon: <History className="w-5 h-5" />, label: "AUDIT LOGS", roles: ['ADMIN'] }
  ].filter(item => item.roles.includes(userRole))

  const stats = [
    { icon: <ClipboardList />, label: "TOTAL BOOKINGS", value: bookings.length.toString(), color: "bg-[#C1A461]" },
    { icon: <DollarSign />, label: "TOTAL REVENUE", value: `₱${totalRevenue.toLocaleString()}`, color: "bg-[#1B2E26]" },
    { icon: <Users />, label: "TOTAL INQUIRIES", value: inquiries.length.toString(), color: "bg-[#1B2E26]" }
  ]

  const getReportCounts = () => {
    const isBookingReport = activeTab === 'BOOKINGS' || activeTab === 'OVERVIEW'
    const dataSource = isBookingReport ? bookings : inquiries
    const now = new Date()
    const todayStr = now.toISOString().split('T')[0]
    
    const daily = dataSource.filter(item => {
      const itemDate = item.createdAt?.toDate?.() || new Date(item.createdAt || item.checkIn)
      return itemDate.toISOString().split('T')[0] === todayStr
    }).length

    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const weekly = dataSource.filter(item => {
      const itemDate = item.createdAt?.toDate?.() || new Date(item.createdAt || item.checkIn)
      return itemDate >= lastWeek
    }).length

    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    const monthly = dataSource.filter(item => {
      const itemDate = item.createdAt?.toDate?.() || new Date(item.createdAt || item.checkIn)
      return itemDate.getMonth() === currentMonth && itemDate.getFullYear() === currentYear
    }).length

    const yearly = dataSource.filter(item => {
      const itemDate = item.createdAt?.toDate?.() || new Date(item.createdAt || item.checkIn)
      return itemDate.getFullYear() === currentYear
    }).length

    return { daily, weekly, monthly, yearly }
  }

  const reportCounts = getReportCounts()

  const reportCards = [
    { label: "DAILY REPORT", count: reportCounts.daily },
    { label: "WEEKLY REPORT", count: reportCounts.weekly },
    { label: "MONTHLY REPORT", count: reportCounts.monthly },
    { label: "YEARLY REPORT", count: reportCounts.yearly }
  ]

  const overviewHeaders = ["DATE", "REF ID", "GUEST", "RESERVATION", "TIER", "REVENUE", "STATUS", "ACTIONS"]
  const bookingHeaders = ["DATE", "REF ID", "GUEST SANCTUARY", "RESERVATION", "TIER", "REVENUE"]

  const handleLogout = async () => {
    try {
      const adminStatusRef = doc(db, 'admin', 'status')
      await setDoc(adminStatusRef, { online: false, lastActive: serverTimestamp() }, { merge: true })
      onLogout()
      navigate('/')
    } catch (error) {
      console.error("Error during logout:", error)
      onLogout()
      navigate('/')
    }
  }

  return (
    <div className="h-screen bg-[#F4F7F6] flex overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className={`bg-[#1B2E26] text-white flex flex-col z-20 h-full overflow-y-auto custom-scrollbar fixed md:relative inset-y-0 left-0 transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out w-full md:w-80`}>
        <div className="p-8 space-y-16 flex-1">
          {/* Logo Section */}
          <div className="flex items-center gap-4">
            <div className="bg-[#C1A461] w-14 h-14 rounded-2xl flex items-center justify-center text-[#1B2E26] shrink-0">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 8C6 8 7 10 9 10C11 10 12 8 14 8C16 8 17 10 19 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                <path d="M4 12C6 12 7 14 9 14C11 14 12 12 14 12C16 12 17 14 19 14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                <path d="M4 16C6 16 7 18 9 18C11 18 12 16 14 16C16 16 17 18 19 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
            </div>
            <span className="text-xl font-serif font-bold italic tracking-tighter uppercase">Rico Haw's Place</span>
          </div>

          {/* Navigation */}
          <nav className="space-y-4">
            {navItems.map((item, i) => (
              <button 
                key={i}
                onClick={() => {
                  setActiveTab(item.label)
                  setMobileMenuOpen(false)
                }}
                className={`w-full flex items-center gap-6 px-6 py-4 transition-all duration-300 group ${
                  activeTab === item.label 
                    ? 'bg-[#C1A461] text-[#1B2E26] rounded-full shadow-lg' 
                    : 'text-white/40 hover:text-white'
                }`}
              >
                {React.cloneElement(item.icon, { 
                  className: `w-6 h-6 ${activeTab === item.label ? 'text-[#1B2E26]' : 'text-white/20 group-hover:text-white'} transition-colors` 
                })}
                <span className="font-bold tracking-widest text-[11px]">
                  {item.label}
                </span>
              </button>
            ))}
          </nav>
        </div>

        {/* Secure Exit */}
        <div className="p-8 border-t border-white/5 mt-auto">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-6 text-[#FF6B6B] hover:opacity-80 transition-all group"
          >
            <LogOut className="w-6 h-6" />
            <span className="font-bold tracking-widest text-[11px] uppercase">SECURE EXIT</span>
          </button>
        </div>
      </aside>

      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-10 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-24 bg-white border-b border-gray-100 flex items-center justify-between px-4 md:px-10 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-12 h-12 rounded-full border border-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-50 transition-all md:hidden"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <LayoutDashboard className="w-5 h-5" />}
            </button>
            <div className="space-y-0.5">
              <p className="text-[#C1A461] font-bold tracking-[0.3em] text-[10px] uppercase">Sanctuary Management</p>
              <p className="text-[#C1A461] font-bold tracking-[0.3em] text-[10px] uppercase">System</p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-md mx-2 md:mx-20 hidden md:block">
            <div className="relative group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 group-focus-within:text-[#C1A461] transition-colors" />
              <input 
                type="text" 
                placeholder="Search by Guest Name, ID, or Package..."
                className="w-full bg-[#F8F9FA] border border-transparent rounded-full pl-12 pr-12 py-3 text-[11px] font-bold tracking-widest text-[#1B2E26] placeholder:text-gray-300 focus:bg-white focus:border-gray-100 transition-all outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-3 h-3 text-gray-400" />
                </button>
              )}
            </div>
          </div>

          {/* Admin Profile */}
          <div className="flex items-center gap-6">
            {/* Automated Notifications Bell */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-3 rounded-2xl transition-all relative ${showNotifications ? 'bg-[#C1A461] text-white' : 'bg-[#F8F9FA] text-[#1B2E26] hover:bg-gray-100'}`}
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white">
                    {notifications.length}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="absolute right-0 mt-4 w-96 bg-white rounded-[32px] shadow-2xl border border-gray-100 z-50 overflow-hidden"
                >
                  <div className="p-6 bg-[#FAF8F2] border-b border-gray-100 flex justify-between items-center">
                    <div>
                      <h4 className="text-[#1B2E26] font-serif italic font-bold text-lg">Alerts Center</h4>
                      <p className="text-[#C1A461] font-bold tracking-widest text-[9px] uppercase">Automated Notifications</p>
                    </div>
                    <span className="bg-[#1B2E26] text-white px-3 py-1 rounded-full text-[9px] font-black">{notifications.length} NEW</span>
                  </div>

                  <div className="max-h-[450px] overflow-y-auto custom-scrollbar">
                    {notifications.length === 0 ? (
                      <div className="p-12 text-center text-gray-300">
                        <Info className="w-12 h-12 mx-auto mb-4 opacity-10" />
                        <p className="text-[10px] font-bold uppercase tracking-widest">No active alerts</p>
                      </div>
                    ) : (
                      notifications.map((alert) => (
                        <button 
                          key={alert.id} 
                          onClick={() => {
                            setActiveTab(alert.targetTab);
                            setSearchQuery(alert.searchValue || '');
                            setShowNotifications(false);
                          }}
                          className="w-full p-6 border-b border-gray-50 hover:bg-[#FAF8F2] transition-colors flex gap-4 text-left group"
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ${
                            alert.priority === 'high' ? 'bg-red-50 text-red-500' : 
                            alert.priority === 'medium' ? 'bg-blue-50 text-blue-500' : 'bg-gray-50 text-gray-400'
                          }`}>
                            {alert.type === 'DOUBLE_BOOKING' ? <AlertTriangle className="w-5 h-5" /> : 
                             alert.type === 'NEW_BOOKING' ? <CheckCircle2 className="w-5 h-5" /> : <Info className="w-5 h-5" />}
                          </div>
                          <div className="space-y-1 flex-1">
                            <div className="flex justify-between items-start">
                              <h5 className="text-[11px] font-black text-[#1B2E26] uppercase tracking-tight group-hover:text-[#C1A461] transition-colors">{alert.title}</h5>
                              <span className="text-[8px] font-bold text-gray-300 uppercase">
                                {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-[11px] font-medium text-gray-500 leading-relaxed line-clamp-2">{alert.message}</p>
                            <div className="flex items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <span className="text-[8px] font-black text-[#C1A461] uppercase tracking-widest">View in {alert.targetTab}</span>
                              <TrendingUp className="w-2 h-2 text-[#C1A461]" />
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                  
                  <div className="p-4 bg-gray-50 text-center">
                    <button 
                      onClick={() => setShowNotifications(false)}
                      className="text-[9px] font-black tracking-[0.2em] text-[#C1A461] uppercase hover:text-[#1B2E26] transition-colors"
                    >
                      Close Alerts Panel
                    </button>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="text-right">
              <p className="text-[#1B2E26] font-bold tracking-tight text-[11px] uppercase leading-none mb-1">Rico Admin</p>
              <p className="text-[#C1A461] font-bold tracking-widest text-[9px] uppercase">{userRole}</p>
            </div>
            <div className="w-12 h-12 bg-[#1B2E26] rounded-full flex items-center justify-center text-white">
              <User className="w-5 h-5" />
            </div>
          </div>
        </header>

        {/* Main Content Scrollable Area */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-10">
          {activeTab === 'OVERVIEW' ? (
            <div className="space-y-10">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
                {stats.map((stat, i) => (
                  <div key={i} className="bg-white rounded-[40px] p-8 flex items-center gap-8 shadow-sm relative overflow-hidden group hover:shadow-xl transition-all duration-500">
                    {/* Decorative cut effect background */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#FDFCF8] rounded-bl-[80px] -mr-8 -mt-8 opacity-50" />
                    
                    <div className={`w-16 h-16 rounded-2xl ${stat.color} flex items-center justify-center text-white shadow-lg shrink-0`}>
                      {React.cloneElement(stat.icon, { className: "w-6 h-6" })}
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex items-center gap-4">
                        <h3 className="text-5xl font-serif italic font-bold text-[#1B2E26] leading-none">{stat.value}</h3>
                        {stat.trend && (
                          <span className="text-[#10B981] text-[9px] font-bold tracking-widest flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" /> {stat.trend}
                          </span>
                        )}
                      </div>
                      <p className="text-[#A1A1A1] font-bold tracking-[0.2em] text-[10px] uppercase">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Real-Time Availability Bar */}
              <div className="bg-white rounded-[40px] p-10 shadow-sm border border-gray-50 overflow-hidden">
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h3 className="text-2xl font-serif italic font-bold text-[#1B2E26]">Live Sanctuary Availability</h3>
                    <p className="text-[#C1A461] font-bold tracking-widest text-[9px] uppercase mt-1">Next 14-Day Occupancy Forecast</p>
                  </div>
                  <div className="flex gap-4">
                    {['AVAILABLE', 'PARTIAL', 'BUSY', 'FULLY BOOKED'].map((lbl) => (
                      <div key={lbl} className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${
                          lbl === 'AVAILABLE' ? 'bg-emerald-500 opacity-20' : 
                          lbl === 'PARTIAL' ? 'bg-[#C1A461] opacity-40' : 
                          lbl === 'BUSY' ? 'bg-orange-500 opacity-70' : 'bg-red-500'
                        }`} />
                        <span className="text-[8px] font-black tracking-widest text-gray-400 uppercase">{lbl}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-4 custom-scrollbar">
                  {availabilityData.map((day, i) => (
                    <motion.button
                      key={day.date}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => {
                        setActiveTab('BOOKINGS');
                        setSearchQuery(day.date);
                      }}
                      className={`flex-1 min-w-[100px] p-6 rounded-3xl border transition-all duration-500 flex flex-col items-center gap-4 relative group cursor-pointer ${
                        day.isToday ? 'border-[#C1A461] bg-[#FAF8F2]' : 'border-gray-50 bg-white hover:border-gray-200 hover:shadow-lg hover:-translate-y-1'
                      }`}
                    >
                      {day.isToday && (
                        <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-[#C1A461] text-white text-[7px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest z-10">
                          TODAY
                        </span>
                      )}
                      <span className="text-[10px] font-black tracking-widest text-[#1B2E26] uppercase">{day.label}</span>
                      
                      {/* Occupancy Visualizer */}
                      <div className="w-full h-24 bg-gray-50 rounded-2xl relative overflow-hidden flex items-end p-1">
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: `${Math.min((day.count / 5) * 100, 100)}%` }}
                          className={`w-full rounded-xl transition-all duration-1000 ${day.color} ${day.opacity}`}
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className={`text-sm font-serif italic font-bold ${day.count > 0 ? 'text-[#1B2E26]' : 'text-gray-200'}`}>
                            {day.count}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-center gap-1">
                        <span className={`text-[8px] font-black tracking-tighter uppercase ${
                          day.count >= 5 ? 'text-red-500' : 
                          day.count >= 3 ? 'text-orange-500' : 
                          day.count > 0 ? 'text-[#C1A461]' : 'text-emerald-500 opacity-40'
                        }`}>
                          {day.status}
                        </span>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <History className="w-2.5 h-2.5 text-[#C1A461]" />
                          <span className="text-[7px] font-black text-[#C1A461] uppercase tracking-widest">View History</span>
                        </div>
                      </div>

                      {/* Tooltip on Hover */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-48 bg-[#1B2E26] text-white p-4 rounded-2xl opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-300 z-50 shadow-2xl scale-95 group-hover:scale-100 origin-bottom">
                        <p className="text-[9px] font-black tracking-widest uppercase text-[#C1A461] mb-2">{day.date}</p>
                        {day.bookings.length > 0 ? (
                          <div className="space-y-2">
                            {day.bookings.slice(0, 3).map(b => (
                              <div key={b.id} className="flex justify-between items-center text-[10px] border-b border-white/5 pb-1 text-left">
                                <span className="font-bold truncate max-w-[80px]">{b.name}</span>
                                <span className="opacity-40 text-[8px] uppercase">{b.package.slice(0, 10)}</span>
                              </div>
                            ))}
                            {day.count > 3 && <p className="text-[8px] text-center opacity-40 mt-1">+{day.count - 3} more guests</p>}
                          </div>
                        ) : (
                          <p className="text-[10px] italic opacity-40">No reservations scheduled</p>
                        )}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 w-3 h-3 bg-[#1B2E26] rotate-45 -mt-1.5" />
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Recent Entries Section: Listahan ng mga pinakabagong bookings */}
              <div className="bg-white rounded-[60px] p-12 shadow-sm min-h-[500px]">
                <div className="flex justify-between items-center mb-10">
                  <h3 className="text-3xl font-serif italic font-bold text-[#1B2E26]">Recent Bookings</h3>
                  <button 
                    onClick={() => setActiveTab('BOOKINGS')}
                    className="text-[10px] font-bold tracking-widest text-[#C1A461] uppercase hover:underline"
                  >
                    View All {bookings.length}
                  </button>
                </div>

                {/* Table Header: Mga pamagat ng column sa table */}
                <div className="grid grid-cols-[1fr_1.2fr_2fr_1.5fr_1.2fr_1.2fr_1.2fr_1fr] px-4 pb-6 border-b-2 border-[#C1A461]/20 items-center">
                  {["DATE", "RECEIPT NO.", "GUEST", "PACKAGE", "CHECK IN", "CHECK OUT", "STATUS", "ACTIONS"].map((header, i) => (
                    <span key={i} className={`text-[10px] font-bold tracking-[0.3em] text-[#A1A1A1] uppercase ${
                      i === 0 ? 'text-left' : i === 2 ? 'text-left' : i === 7 ? 'text-right' : 'text-center'
                    }`}>
                      {header}
                    </span>
                  ))}
                </div>

                {/* Data Rows: Ang mismong listahan ng bookings */}
                <div className="divide-y divide-gray-50">
                  {bookings.length > 0 ? (
                    bookings.slice(0, 5).map((booking) => (
                      <div key={booking.id} className="grid grid-cols-[1fr_1.2fr_2fr_1.5fr_1.2fr_1.2fr_1.2fr_1fr] px-4 py-8 items-center text-center">
                        <span className="text-[11px] font-bold text-[#1B2E26] text-left">
                          {booking.createdAt?.toDate?.().toLocaleDateString() || 'Recent'}
                        </span>
                        <span className="text-[10px] font-black text-river-gold uppercase tracking-tighter text-center">
                          {booking.referenceNumber || `RH-${booking.id.slice(-6).toUpperCase()}`}
                        </span>
                        <div className="text-left flex flex-col">
                          <span className="text-[11px] font-bold text-[#1B2E26]">{booking.name}</span>
                          <span className="text-[9px] text-gray-400 font-medium">{booking.email}</span>
                        </div>
                        <span className="text-[11px] font-bold text-[#C1A461] uppercase tracking-tighter text-center">{booking.package}</span>
                        <div className="flex flex-col text-center">
                          <span className="text-[11px] font-medium text-gray-400">{booking.checkIn}</span>
                          <span className="text-[9px] font-bold text-river-gold">{booking.checkInTime}</span>
                        </div>
                        <div className="flex flex-col text-center">
                          <span className="text-[11px] font-medium text-gray-400">{booking.checkOut}</span>
                          <span className="text-[9px] font-bold text-river-gold">{booking.checkOutTime}</span>
                        </div>
                        <div className="flex justify-center">
                          <span className={`px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest ${
                            booking.status === 'PENDING' ? 'bg-orange-50 text-orange-500' : 'bg-green-50 text-green-500'
                          }`}>
                            {booking.status}
                          </span>
                        </div>
                        {/* Action Buttons: Mail, Check-in, Delete */}
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleSendReceipt(booking)}
                            className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors text-blue-400"
                            title="Send Receipt to Gmail"
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </button>
                          {userRole !== 'ACCOUNTANT' && (
                            <button 
                              onClick={() => handleStatusChange(booking.id, booking.status, 'bookings')}
                              className="p-1.5 hover:bg-gray-50 rounded-lg transition-colors text-[#C1A461]"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {userRole === 'ADMIN' && (
                            <button 
                              onClick={() => handleDelete(booking.id, 'bookings')}
                              className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-red-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-32 opacity-10">
                      <ClipboardList className="w-24 h-24 text-[#1B2E26] mb-6" />
                      <p className="font-bold tracking-[0.4em] text-lg uppercase">No Booking Records</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : activeTab === 'BOOKINGS' ? (
            <div className="space-y-12">
              <div className="space-y-10">
                <div className="flex justify-between items-end border-b border-[#C1A461]/20 pb-4">
                  <p className="text-[#C1A461] font-bold tracking-[0.3em] text-[10px] uppercase">Master Reservation Dashboard</p>
                  <div className="flex gap-4">
                    {/* Toggle Advanced Filters Button */}
                    <button 
                      onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-[9px] font-black tracking-widest transition-all ${
                        showAdvancedFilters ? 'bg-[#C1A461] text-[#1B2E26]' : 'bg-white text-gray-400 border border-gray-100 hover:border-[#C1A461]'
                      }`}
                    >
                      <Filter className="w-3 h-3" />
                      {showAdvancedFilters ? 'HIDE FILTERS' : 'ADVANCED FILTERS'}
                    </button>
                    {/* Export to Excel/CSV Button */}
                    <button 
                      onClick={() => handleExportCSV(bookings, 'Bookings_Report')}
                      className="flex items-center gap-2 px-4 py-2 bg-[#1B2E26] text-white rounded-full text-[9px] font-black tracking-widest hover:bg-[#C1A461] transition-all shadow-md"
                    >
                      <Download className="w-3 h-3" />
                      EXPORT EXCEL
                    </button>
                  </div>
                </div>
                
                {/* Advanced Filters Panel: Dito pwedeng mag-filter base sa date range, package, at guest tier */}
                {showAdvancedFilters && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="bg-white rounded-[32px] p-8 border border-[#C1A461]/10 grid grid-cols-4 gap-8 shadow-sm"
                  >
                    {/* Date Range Filter */}
                    <div className="space-y-3">
                      <label className="text-[9px] font-black tracking-widest text-[#C1A461] uppercase ml-2">Date Range</label>
                      <div className="flex items-center gap-2">
                        <input 
                          type="date" 
                          value={dateRange.start}
                          onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                          className="w-full bg-[#F8F9FA] border-none rounded-xl px-4 py-3 text-[10px] font-bold tracking-widest text-[#1B2E26] outline-none focus:ring-1 focus:ring-[#C1A461]/30"
                        />
                        <span className="text-gray-300 text-[10px] font-bold">TO</span>
                        <input 
                          type="date" 
                          value={dateRange.end}
                          onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                          className="w-full bg-[#F8F9FA] border-none rounded-xl px-4 py-3 text-[10px] font-bold tracking-widest text-[#1B2E26] outline-none focus:ring-1 focus:ring-[#C1A461]/30"
                        />
                      </div>
                    </div>

                    {/* Package Filter Selection */}
                    <div className="space-y-3">
                      <label className="text-[9px] font-black tracking-widest text-[#C1A461] uppercase ml-2">Sanctuary Package</label>
                      <select 
                        value={packageFilter}
                        onChange={(e) => setPackageFilter(e.target.value)}
                        className="w-full bg-[#F8F9FA] border-none rounded-xl px-4 py-3 text-[10px] font-bold tracking-widest text-[#1B2E26] outline-none focus:ring-1 focus:ring-[#C1A461]/30 appearance-none"
                      >
                        <option value="ALL">ALL PACKAGES</option>
                        <option value="DAYLIGHT PASS">DAYLIGHT PASS</option>
                        <option value="TWILIGHT PASS">TWILIGHT PASS</option>
                        <option value="LITTLE EXPLORERS">LITTLE EXPLORERS</option>
                      </select>
                    </div>

                    {/* Guest Tier Filter Selection */}
                    <div className="space-y-3">
                      <label className="text-[9px] font-black tracking-widest text-[#C1A461] uppercase ml-2">Guest Tier</label>
                      <select 
                        value={guestTypeFilter}
                        onChange={(e) => setGuestTypeFilter(e.target.value)}
                        className="w-full bg-[#F8F9FA] border-none rounded-xl px-4 py-3 text-[10px] font-bold tracking-widest text-[#1B2E26] outline-none focus:ring-1 focus:ring-[#C1A461]/30 appearance-none"
                      >
                        <option value="ALL">ALL TIERS</option>
                        <option value="STANDARD">STANDARD GUEST</option>
                        <option value="SENIOR/PWD">SENIOR / PWD</option>
                        <option value="LOYALTY">RETURNING GUEST</option>
                      </select>
                    </div>

                    {/* Reset Filters Button */}
                    <div className="flex items-end pb-1 gap-2">
                      <button 
                        onClick={() => {
                          setDateRange({ start: '', end: '' });
                          setPackageFilter('ALL');
                          setGuestTypeFilter('ALL');
                        }}
                        className="flex-1 bg-gray-50 text-gray-400 py-3 rounded-xl text-[9px] font-black tracking-widest hover:bg-gray-100 transition-all uppercase"
                      >
                        Reset
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Report Cards Grid: Mabilisang filter para sa Daily, Weekly, Monthly, at Yearly reports */}
                <div className="grid grid-cols-4 gap-6">
                  {reportCards.map((card, i) => (
                    <div key={i} className="relative group">
                      <button 
                        onClick={() => setReportFilter(reportFilter === card.label ? 'ALL' : card.label)}
                        className={`w-full bg-white rounded-3xl p-6 py-8 flex items-center gap-6 shadow-sm hover:shadow-md transition-all border-2 ${
                          reportFilter === card.label ? 'border-[#C1A461] bg-[#FAF8F2]' : 'border-transparent'
                        }`}
                      >
                        <div className={`w-12 h-12 rounded-xl border border-gray-100 flex items-center justify-center shadow-sm transition-all ${
                          reportFilter === card.label ? 'bg-[#C1A461] text-white' : 'text-[#C1A461] bg-white group-hover:bg-[#C1A461] group-hover:text-white'
                        }`}>
                          <Printer className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col items-start">
                          <span className="font-bold tracking-[0.2em] text-[11px] text-[#1B2E26] uppercase">{card.label}</span>
                          <span className="text-[10px] font-black text-[#C1A461] mt-1">{card.count} RECORDS</span>
                        </div>
                      </button>
                      
                      {/* Floating Print Action: Print button para sa bawat report card */}
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrintReport(card.label);
                        }}
                        className="absolute -top-2 -right-2 w-8 h-8 bg-[#1B2E26] text-white rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#C1A461]"
                        title="Print this report"
                      >
                        <Printer className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Master Booking List Section: Ang kabuuang listahan ng lahat ng reservations */}
              <div className="bg-white rounded-[60px] p-12 shadow-sm min-h-[600px]">
                <div className="flex justify-between items-center mb-16">
                  <div className="space-y-1">
                    <h3 className="text-4xl font-serif italic font-bold text-[#1B2E26]">Master Booking List</h3>
                    {reportFilter !== 'ALL' && (
                      <p className="text-[#C1A461] font-bold text-[10px] uppercase tracking-widest flex items-center gap-2">
                        <TrendingUp className="w-3 h-3" /> Showing: {reportFilter}
                        <button onClick={() => setReportFilter('ALL')} className="ml-2 underline hover:text-[#1B2E26]">Clear Filter</button>
                      </p>
                    )}
                  </div>
                  <span className="text-[10px] font-bold tracking-[0.3em] text-[#A1A1A1] uppercase">{getFilteredData(bookings).length} RESERVATIONS FOUND</span>
                </div>

                {/* Master Table Header */}
                <div className="grid grid-cols-[1fr_1.2fr_2fr_1.5fr_1.2fr_1.2fr_1fr_1.2fr_1fr] px-4 pb-10 border-b border-gray-50 items-center">
                  {["DATE", "RECEIPT NO.", "GUEST", "PACKAGE", "CHECK IN", "CHECK OUT", "TOTAL", "STATUS", "ACTIONS"].map((header, i) => (
                    <span key={header} className={`text-[10px] font-bold tracking-[0.3em] text-[#A1A1A1] uppercase ${
                      i === 0 ? 'text-left' : i === 2 ? 'text-left' : i === 8 ? 'text-right' : 'text-center'
                    }`}>
                      {header}
                    </span>
                  ))}
                </div>

                {/* Master Data Rows: I-loop ang lahat ng naka-filter na bookings */}
                <div className="divide-y divide-gray-50">
                  {getFilteredData(bookings).map((booking) => (
                    <div key={booking.id} className="grid grid-cols-[1fr_1.2fr_2fr_1.5fr_1.2fr_1.2fr_1fr_1.2fr_1fr] px-4 py-10 items-center text-center">
                      <span className="text-[11px] font-bold text-[#1B2E26] text-left">
                        {booking.createdAt?.toDate?.().toLocaleDateString() || 'Recent'}
                      </span>
                      <span className="text-[10px] font-black text-river-gold uppercase tracking-tighter text-center">
                        RH-{booking.id.slice(-6).toUpperCase()}
                      </span>
                      <div className="text-left flex flex-col">
                        <span className="text-[11px] font-bold text-[#1B2E26]">{booking.name}</span>
                        <span className="text-[9px] text-gray-400 font-medium">{booking.email}</span>
                      </div>
                      <span className="text-[11px] font-bold text-[#C1A461] uppercase tracking-tighter text-center">{booking.package}</span>
                      <div className="flex flex-col text-center">
                        <span className="text-[11px] font-medium text-gray-400">{booking.checkIn}</span>
                        <span className="text-[9px] font-bold text-river-gold">{booking.checkInTime}</span>
                      </div>
                      <div className="flex flex-col text-center">
                        <span className="text-[11px] font-medium text-gray-400">{booking.checkOut}</span>
                        <span className="text-[9px] font-bold text-river-gold">{booking.checkOutTime}</span>
                      </div>
                      <span className="text-[11px] font-bold text-[#1B2E26] text-center">₱{booking.totalAmount?.toLocaleString()}</span>
                      <div className="flex justify-center">
                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest ${
                          booking.status === 'PENDING' ? 'bg-orange-50 text-orange-500' : 'bg-green-50 text-green-500'
                        }`}>
                          {booking.status}
                        </span>
                      </div>
                      {/* Master Action Buttons */}
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => handleSendReceipt(booking)}
                          className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors text-blue-400"
                          title="Send Receipt to Gmail"
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </button>
                        {userRole !== 'ACCOUNTANT' && (
                          <button 
                            onClick={() => handleStatusChange(booking.id, booking.status, 'bookings')}
                            className="p-1.5 hover:bg-gray-50 rounded-lg transition-colors text-[#C1A461]"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {userRole === 'ADMIN' && (
                          <button 
                            onClick={() => handleDelete(booking.id, 'bookings')}
                            className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : activeTab === 'INQUIRIES' ? (
            <div className="space-y-12">
              <div className="space-y-10">
                <p className="text-[#C1A461] font-bold tracking-[0.3em] text-[10px] uppercase border-b border-[#C1A461]/20 pb-4">Real-time Management Dashboard</p>
                
                {/* Report Cards Grid: Mabilisang filter para sa mga inquiries */}
                <div className="grid grid-cols-4 gap-6">
                  {reportCards.map((card, i) => (
                    <div key={i} className="relative group">
                      <button 
                        onClick={() => setReportFilter(reportFilter === card.label ? 'ALL' : card.label)}
                        className={`w-full bg-white rounded-3xl p-6 py-8 flex items-center gap-6 shadow-sm hover:shadow-md transition-all border-2 ${
                          reportFilter === card.label ? 'border-[#C1A461] bg-[#FAF8F2]' : 'border-transparent'
                        }`}
                      >
                        <div className={`w-12 h-12 rounded-xl border border-gray-100 flex items-center justify-center shadow-sm transition-all ${
                          reportFilter === card.label ? 'bg-[#C1A461] text-white' : 'text-[#C1A461] bg-white group-hover:bg-[#C1A461] group-hover:text-white'
                        }`}>
                          <Printer className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col items-start">
                          <span className="font-bold tracking-[0.2em] text-[11px] text-[#1B2E26] uppercase">{card.label}</span>
                          <span className="text-[10px] font-black text-[#C1A461] mt-1">{card.count} RECORDS</span>
                        </div>
                      </button>
                      
                      {/* Floating Print Action: Print button para sa report card */}
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrintReport(card.label);
                        }}
                        className="absolute -top-2 -right-2 w-8 h-8 bg-[#1B2E26] text-white rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#C1A461]"
                        title="Print this report"
                      >
                        <Printer className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Master Inquiry List Section: Kabuuang listahan ng lahat ng inquiries mula sa contact form */}
              <div className="bg-white rounded-[60px] p-12 shadow-sm min-h-[600px]">
                <div className="flex justify-between items-center mb-16">
                  <div className="space-y-1">
                    <h3 className="text-4xl font-serif italic font-bold text-[#1B2E26]">Master Inquiry List</h3>
                    {reportFilter !== 'ALL' && (
                      <p className="text-[#C1A461] font-bold text-[10px] uppercase tracking-widest flex items-center gap-2">
                        <TrendingUp className="w-3 h-3" /> Showing: {reportFilter}
                        <button onClick={() => setReportFilter('ALL')} className="ml-2 underline hover:text-[#1B2E26]">Clear Filter</button>
                      </p>
                    )}
                  </div>
                  <span className="text-[10px] font-bold tracking-[0.3em] text-[#A1A1A1] uppercase">{getFilteredData(inquiries).length} RECORDS FOUND</span>
                </div>

                {/* Table Header: Mga pamagat ng column sa inquiries table */}
                <div className="grid grid-cols-[1fr_1.5fr_2fr_2fr_1.2fr_1fr] px-4 pb-10 border-b border-gray-50 items-center">
                  {["DATE", "GUEST", "EMAIL", "MESSAGE", "STATUS", "ACTIONS"].map((header, i) => (
                    <span key={header} className={`text-[10px] font-bold tracking-[0.3em] text-[#A1A1A1] uppercase ${
                      i === 0 ? 'text-left' : i === 1 ? 'text-left' : i === 5 ? 'text-right' : 'text-center'
                    }`}>
                      {header}
                    </span>
                  ))}
                </div>

                {/* Data Rows: I-loop ang lahat ng inquiries */}
                <div className="divide-y divide-gray-50">
                  {getFilteredData(inquiries).length > 0 ? (
                    getFilteredData(inquiries).map((inquiry) => (
                      <div key={inquiry.id} className="grid grid-cols-[1fr_1.5fr_2fr_2fr_1.2fr_1fr] px-4 py-10 items-center text-center">
                        <span className="text-[11px] font-bold text-[#1B2E26] text-left">
                          {inquiry.createdAt?.toDate?.().toLocaleDateString() || 'Recent'}
                        </span>
                        <span className="text-[11px] font-bold text-[#1B2E26] text-left">{inquiry.name}</span>
                        <span className="text-[11px] font-medium text-gray-400 text-center truncate px-2">{inquiry.email}</span>
                        <span className="text-[11px] font-medium text-gray-400 text-center truncate px-4">{inquiry.message}</span>
                        <div className="flex justify-center">
                          <span className={`px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest ${
                            inquiry.status === 'PENDING' ? 'bg-orange-50 text-orange-500' : 'bg-green-50 text-green-500'
                          }`}>
                            {inquiry.status}
                          </span>
                        </div>
                        {/* Action Buttons: Status change and delete */}
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleStatusChange(inquiry.id, inquiry.status, 'inquiries')}
                            className="p-1.5 hover:bg-gray-50 rounded-lg transition-colors text-[#C1A461]"
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </button>
                          {userRole === 'ADMIN' && (
                            <button 
                              onClick={() => handleDelete(inquiry.id, 'inquiries')}
                              className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-red-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-32 opacity-10">
                      <Mail className="w-24 h-24 text-[#1B2E26] mb-6" />
                      <p className="font-bold tracking-[0.4em] text-lg uppercase">No Inquiry Records</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : activeTab === 'FOR CHECK IN' || activeTab === 'FOR CHECK OUT' ? (
            <div className="space-y-12">
              <div className="flex justify-between items-center">
                <div className="space-y-4">
                  <h2 className="text-6xl font-serif italic font-bold text-[#1B2E26]">
                    {activeTab === 'FOR CHECK IN' ? 'Guest Arrivals' : 'Active Guests (Departures)'}
                  </h2>
                  <p className="text-[#C1A461] font-bold tracking-[0.3em] text-[10px] uppercase">
                    {activeTab === 'FOR CHECK IN' ? checkInsToday.length : checkOutsToday.length} GUESTS {activeTab === 'FOR CHECK IN' ? 'DUE FOR CHECK IN' : 'CURRENTLY IN RESORT'}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-[60px] p-12 shadow-sm min-h-[600px]">
                <div className="grid grid-cols-[1.2fr_1.5fr_1.5fr_1.2fr_1.2fr_1.2fr_1fr] px-4 pb-10 border-b border-gray-50 items-center">
                  {["RECEIPT NO.", "GUEST", "EMAIL", "CHECK IN", "CHECK OUT", "STATUS", "ACTIONS"].map((header, i) => (
                    <span key={header} className={`text-[10px] font-bold tracking-[0.3em] text-[#A1A1A1] uppercase ${
                      i === 0 ? 'text-left' : i === 1 ? 'text-left' : i === 6 ? 'text-right' : 'text-center'
                    }`}>
                      {header}
                    </span>
                  ))}
                </div>

                <div className="divide-y divide-gray-50">
                  {(activeTab === 'FOR CHECK IN' ? checkInsToday : checkOutsToday).length > 0 ? (
                    (activeTab === 'FOR CHECK IN' ? checkInsToday : checkOutsToday).map((booking) => (
                      <div key={booking.id} className="grid grid-cols-[1.2fr_1.5fr_1.5fr_1.2fr_1.2fr_1.2fr_1fr] px-4 py-10 items-center text-center">
                        <span className="text-[10px] font-black text-river-gold uppercase tracking-tighter text-left">
                          RH-{booking.id.slice(-6).toUpperCase()}
                        </span>
                        <div className="text-left flex flex-col">
                          <span className="text-[11px] font-bold text-[#1B2E26]">{booking.name}</span>
                          <span className="text-[9px] text-gray-400 font-medium uppercase tracking-tighter">{booking.package}</span>
                        </div>
                        <span className="text-[11px] font-medium text-gray-400 text-center truncate px-2">{booking.email}</span>
                        <div className="flex flex-col text-center">
                          <span className="text-[11px] font-medium text-gray-400">{booking.checkIn}</span>
                          <span className="text-[9px] font-bold text-river-gold">{booking.checkInTime}</span>
                        </div>
                        <div className="flex flex-col text-center">
                          <span className="text-[11px] font-medium text-gray-400">{booking.checkOut}</span>
                          <span className="text-[9px] font-bold text-river-gold">{booking.checkOutTime}</span>
                        </div>
                        <div className="flex justify-center">
                          <span className={`px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest ${
                            booking.status === 'CHECKED IN' ? 'bg-green-50 text-green-500' : 
                            booking.status === 'COMPLETED' ? 'bg-blue-50 text-blue-500' :
                            'bg-orange-50 text-orange-500'
                          }`}>
                            {booking.status || 'CONFIRMED'}
                          </span>
                        </div>
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleSendReceipt(booking)}
                            className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors text-blue-400"
                            title="Send Receipt to Gmail"
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </button>
                          {activeTab === 'FOR CHECK IN' && booking.status !== 'CHECKED IN' && booking.status !== 'COMPLETED' && (
                            <button 
                              onClick={() => handleStatusChange(booking.id, booking.status, 'bookings')}
                              className="bg-[#1B2E26] text-white px-4 py-1.5 rounded-full text-[8px] font-black tracking-widest uppercase hover:bg-[#C1A461] transition-all"
                            >
                              Check In
                            </button>
                          )}
                          {activeTab === 'FOR CHECK OUT' && booking.status === 'CHECKED IN' && (
                            <button 
                              onClick={() => handleStatusChange(booking.id, booking.status, 'bookings')}
                              className="bg-[#C1A461] text-[#1B2E26] px-4 py-1.5 rounded-full text-[8px] font-black tracking-widest uppercase hover:bg-[#1B2E26] hover:text-white transition-all"
                            >
                              Check Out
                            </button>
                          )}
                          {userRole === 'ADMIN' && (
                            <button 
                              onClick={() => handleDelete(booking.id, 'bookings')}
                              className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-red-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-32 opacity-10">
                      <Activity className="w-24 h-24 text-[#1B2E26] mb-6" />
                      <p className="font-bold tracking-[0.4em] text-lg uppercase">No {activeTab === 'FOR CHECK IN' ? 'Arrivals' : 'Guests in Resort'}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : activeTab === 'ANALYTICS' ? (
            <div className="space-y-12">
              {/* Analytics Header Panel */}
              <div className="flex justify-between items-center">
                <div className="space-y-4">
                  <h2 className="text-6xl font-serif italic font-bold text-[#1B2E26]">Analytics Panel</h2>
                </div>
                <div className="flex items-center gap-4">
                  <div className="bg-white border border-gray-100 px-6 py-3 rounded-full shadow-sm flex items-center gap-3">
                    <TrendingUp className="w-4 h-4 text-[#10B981]" />
                    <span className="text-[10px] font-bold tracking-widest text-[#10B981] uppercase">100% Weekly Growth</span>
                  </div>
                  <div className="bg-white border border-gray-100 px-6 py-3 rounded-full shadow-sm">
                    <span className="text-[10px] font-bold tracking-widest text-[#1B2E26] uppercase">Live Data</span>
                  </div>
                </div>
              </div>

              {/* Secondary Stats Row */}
              <div className="grid grid-cols-3 gap-8">
                {[
                  { 
                    icon: <Activity />, 
                    label: "PEAK OCCUPANCY", 
                    value: "Saturday — Sunday", 
                    color: "text-[#3B82F6]", 
                    bgColor: "bg-[#EFF6FF]" 
                  },
                  { 
                    icon: <PieChart />, 
                    label: "RETENTION RATE", 
                    value: "42.8% Return Guests", 
                    color: "text-[#10B981]", 
                    bgColor: "bg-[#ECFDF5]" 
                  },
                  { 
                    icon: <TrendingUp />, 
                    label: "AVG. BASKET VALUE", 
                    value: `₱${avgBasketValue.toLocaleString()}`, 
                    color: "text-[#F59E0B]", 
                    bgColor: "bg-[#FFFBEB]" 
                  }
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white rounded-[40px] p-10 flex items-center gap-8 shadow-sm hover:shadow-xl transition-all duration-500"
                  >
                    <div className={`w-16 h-16 rounded-2xl ${item.bgColor} flex items-center justify-center ${item.color} shrink-0`}>
                      {React.cloneElement(item.icon, { className: "w-7 h-7" })}
                    </div>
                    <div className="space-y-1">
                      <p className="text-[#8E9AAF] font-bold tracking-[0.1em] text-[10px] uppercase">{item.label}</p>
                      <h3 className="text-3xl font-serif italic font-bold text-[#1B2E26] leading-tight">
                        {item.value}
                      </h3>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Analytics Content Grid */}
              <div className="grid grid-cols-3 gap-8 h-[600px]">
                {/* Revenue Velocity Chart Area */}
                <div className="col-span-2 bg-white rounded-[60px] p-12 shadow-sm flex flex-col relative overflow-hidden">
                  <div className="flex justify-between items-start mb-12">
                    <div className="space-y-2">
                      <h3 className="text-2xl font-serif italic font-bold text-[#1B2E26]">Revenue Velocity</h3>
                      <p className="text-[10px] font-bold tracking-[0.2em] text-[#A1A1A1] uppercase">7-Day Financial Performance</p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-[#FDFCF8] flex items-center justify-center text-[#C1A461] border border-gray-50">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                  </div>

                  {/* Graph Placeholder */}
                  <div className="flex-1 flex flex-col justify-between py-4">
                    {['₱4', '₱3', '₱2', '₱1', '₱0'].map((level) => (
                      <div key={level} className="flex items-center gap-6">
                        <span className="text-[10px] font-bold text-[#A1A1A1] w-8">{level}</span>
                        <div className="flex-1 h-px bg-gray-50 border-t border-dashed border-gray-200" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sanctuary Tiers Side Panel */}
                <div className="bg-[#1B2E26] rounded-[60px] p-12 text-white flex flex-col shadow-2xl relative overflow-hidden">
                  {/* Decorative cut background */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-[80px] -mr-8 -mt-8" />
                  
                  <div className="relative z-10 text-center space-y-2 mb-16">
                    <h3 className="text-2xl font-serif italic font-bold text-[#C1A461]">Sanctuary Tiers</h3>
                    <p className="text-[9px] font-bold tracking-[0.3em] text-white/40 uppercase">Booking Distribution</p>
                  </div>

                  <div className="flex-1 flex flex-col items-center justify-center opacity-20 space-y-4">
                    <p className="text-[10px] font-bold tracking-[0.3em] uppercase">No Tier</p>
                    <p className="text-[10px] font-bold tracking-[0.3em] uppercase">Data</p>
                    <p className="text-[10px] font-bold tracking-[0.3em] uppercase">Available</p>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'AUDIT LOGS' ? (
            <div className="space-y-12">
              <div className="flex justify-between items-center">
                <div className="space-y-4">
                  <h2 className="text-6xl font-serif italic font-bold text-[#1B2E26]">Audit Logs</h2>
                  <p className="text-[#C1A461] font-bold tracking-[0.3em] text-[10px] uppercase">Dashboard Activity & Security Monitoring</p>
                </div>
                <div className="w-16 h-16 rounded-2xl bg-[#1B2E26] flex items-center justify-center text-[#C1A461]">
                  <History className="w-8 h-8" />
                </div>
              </div>

              <div className="bg-white rounded-[60px] p-12 shadow-sm min-h-[600px]">
                <div className="grid grid-cols-[1.5fr_1.5fr_1fr_3fr] px-4 pb-10 border-b border-gray-50 items-center">
                  {["TIMESTAMP", "ACTION", "ROLE", "DETAILS"].map((header, i) => (
                    <span key={header} className={`text-[10px] font-bold tracking-[0.3em] text-[#A1A1A1] uppercase ${
                      i === 0 ? 'text-left' : 'text-center'
                    }`}>
                      {header}
                    </span>
                  ))}
                </div>

                <div className="divide-y divide-gray-50">
                  {auditLogs.length > 0 ? (
                    auditLogs.map((log) => (
                      <div key={log.id} className="grid grid-cols-[1.5fr_1.5fr_1fr_3fr] px-4 py-8 items-center text-center hover:bg-[#FAF8F2]/50 transition-colors">
                        <span className="text-[11px] font-bold text-[#1B2E26] text-left">
                          {(log.timestamp?.toDate?.() || log.timestamp)?.toLocaleString('en-PH', { 
                            dateStyle: 'medium', 
                            timeStyle: 'short' 
                          }) || 'Just Now'}
                        </span>
                        <div>
                          <span className={`px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest ${
                            log.action === 'DELETE_RECORD' ? 'bg-red-100 text-red-600' : 
                            log.action === 'STATUS_UPDATE' ? 'bg-blue-100 text-blue-600' :
                            log.action === 'DASHBOARD_ACCESS' ? 'bg-green-100 text-green-600' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {log.action.replace('_', ' ')}
                          </span>
                        </div>
                        <span className="text-[10px] font-black text-[#C1A461] uppercase tracking-tighter text-center">
                          {log.role}
                        </span>
                        <span className="text-[11px] font-medium text-gray-500 text-left px-4 italic">
                          {log.details}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-48 opacity-20">
                      <History className="w-32 h-32 text-[#1B2E26] mb-8 animate-pulse" />
                      <p className="font-bold tracking-[0.5em] text-xl uppercase text-[#1B2E26]">Initializing System Logs...</p>
                      <p className="text-[10px] font-medium uppercase tracking-widest mt-2">Waiting for new activities to be recorded</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </main>
      </div>
    </div>
  )
}

export default AdminDashboard
