
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  GoogleAuthProvider, signInWithPopup, updateProfile, signOut
} from 'firebase/auth'
import {
  collection, doc, getDoc, getDocs, onSnapshot, setDoc, deleteDoc, writeBatch
} from 'firebase/firestore'
import { auth, db } from './firebase'
import {
  LayoutDashboard, Package, ScanLine, Plus, ShieldCheck,
  Bell, Search, CalendarDays, AlertTriangle,
  CheckCircle2, ArrowUpRight, X, Upload, FileText,
  Trash2, RotateCcw, Menu, Sparkles, ChevronRight,
  ShoppingBag, TrendingUp, LoaderCircle, Globe
} from 'lucide-react'
import './App.css'
import FinancialHub from './FinancialHub'

const today = () => new Date().toISOString().slice(0, 10)

const CURRENCIES = [
  { code: 'USD', label: 'US Dollar' },
  { code: 'EUR', label: 'Euro' },
  { code: 'GBP', label: 'British Pound' },
  { code: 'INR', label: 'Indian Rupee' },
  { code: 'JPY', label: 'Japanese Yen' },
  { code: 'CNY', label: 'Chinese Yuan' },
  { code: 'CAD', label: 'Canadian Dollar' },
  { code: 'AUD', label: 'Australian Dollar' },
  { code: 'CHF', label: 'Swiss Franc' },
  { code: 'SGD', label: 'Singapore Dollar' }
]
const formatMoney = (value, currency = 'INR') => new Intl.NumberFormat('en', {
  style: 'currency', currency, maximumFractionDigits: ['JPY'].includes(currency) ? 0 : 2
}).format(Number(value || 0))


const addDays = (date, days) => {
  const result = new Date(`${date}T12:00:00`)
  result.setDate(result.getDate() + Number(days))
  return result.toISOString().slice(0, 10)
}

const addMonths = (date, months) => {
  const result = new Date(`${date}T12:00:00`)
  result.setMonth(result.getMonth() + Number(months))
  return result.toISOString().slice(0, 10)
}

const formatDate = (date) => {
  if (!date) return 'Not specified'
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

const daysLeft = (date) => {
  if (!date) return null
  const a = new Date(`${today()}T00:00:00`)
  const b = new Date(`${date}T00:00:00`)
  return Math.ceil((b - a) / 86400000)
}

const CATEGORIES = ['Electronics', 'Food & Groceries', 'Clothing & Accessories', 'Home & Furniture', 'Books & Stationery', 'Beauty & Personal Care', 'Health & Wellness', 'Sports & Outdoors', 'Toys & Baby', 'Automotive', 'Other']

const inferCategory = (name = '') => {
  const value = name.toLowerCase()
  if (/phone|laptop|computer|headphone|charger|camera|tablet|tv|appliance|electronics|watch/.test(value)) return 'Electronics'
  if (/food|grocery|milk|bread|fruit|vegetable|snack|drink|rice|flour|oil|spice/.test(value)) return 'Food & Groceries'
  if (/shirt|shoe|dress|jean|clothing|jacket|apparel|bag|fashion/.test(value)) return 'Clothing & Accessories'
  if (/sofa|chair|table|desk|bed|furniture|lamp|decor|curtain/.test(value)) return 'Home & Furniture'
  if (/book|notebook|pen|pencil|stationery|paper/.test(value)) return 'Books & Stationery'
  if (/shampoo|skin|beauty|cosmetic|perfume|makeup/.test(value)) return 'Beauty & Personal Care'
  if (/medicine|vitamin|health|medical/.test(value)) return 'Health & Wellness'
  if (/sport|cycle|fitness|gym|ball|outdoor/.test(value)) return 'Sports & Outdoors'
  if (/toy|baby|infant|stroller/.test(value)) return 'Toys & Baby'
  if (/car|automotive|motor|tyre|tire/.test(value)) return 'Automotive'
  return 'Other'
}

const getReturnDate = (item) => item.returnDeadline || (item.returnDays > 0 && item.date ? addDays(item.date, item.returnDays) : null)
const getWarrantyDate = (item) => item.warrantyExpiry || (item.warrantyMonths > 0 && item.date ? addMonths(item.date, item.warrantyMonths) : null)
const getReminderEntries = (item) => [
  ['Return', getReturnDate(item)], ['Warranty', getWarrantyDate(item)],
  ['Expiry', item.expiryDate], ['Best before', item.bestBeforeDate], ['Use by', item.useByDate]
].filter(([, date]) => Boolean(date))

const initialForm = {
  name: '', category: 'Other', productType: '', store: '', platform: '', brand: '', manufacturer: '', publisher: '', distributor: '', spendingPurpose: 'Planned', budgetGroup: '',
  model: '', sku: '', serialNumber: '', batchLotNumber: '', quantity: '1', unit: '', price: '', currency: 'INR', unitPrice: '', subtotal: '', discount: '', tax: '',
  paymentMethod: '', orderId: '', invoiceNumber: '', date: today(), deliveryDate: '', packagingDate: '', manufactureDate: '', expiryDate: '', bestBeforeDate: '', useByDate: '',
  returnDays: '', returnDeadline: '', warrantyMonths: '', warrantyStartDate: '', warrantyExpiry: '', warrantyProvider: '', warrantyType: '', condition: '', notes: '', additionalDetails: {}
}

function App() {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [cloudReady, setCloudReady] = useState(false)
  const [profile, setProfile] = useState({ displayName: '', phone: '' })
  const [currency, setCurrency] = useState(() => localStorage.getItem('dockit-currency') || 'INR')

  useEffect(() => { localStorage.setItem('dockit-currency', currency) }, [currency])
  const [purchases, setPurchases] = useState([])
  const [financialObligations, setFinancialObligations] = useState([])
  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [profileModal, setProfileModal] = useState(false)
  const [profileForm, setProfileForm] = useState({ displayName: '', phone: '' })
  const [profileSaving, setProfileSaving] = useState(false)

  const [activePage, setActivePage] = useState('Dashboard')
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [mode, setMode] = useState('manual')
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [filter, setFilter] = useState('All')
  const [ocrLoading, setOcrLoading] = useState(false)
  const [ocrMessage, setOcrMessage] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const fileRef = useRef(null)
  const purchaseSavingRef = useRef(false)
  const [purchaseSaving, setPurchaseSaving] = useState(false)

  useEffect(() => onAuthStateChanged(auth, nextUser => {
    setUser(nextUser)
    setAuthReady(true)
    if (!nextUser) {
      setPurchases([])
      setFinancialObligations([])
      setProfile({ displayName: '', phone: '' })
      setCloudReady(false)
    }
  }), [])

  useEffect(() => {
    if (!user) return undefined
    let unsubscribePurchases = () => {}
    let unsubscribeObligations = () => {}
    let cancelled = false
    setCloudReady(false)
    const loadAccount = async () => {
      try {
        const profileRef = doc(db, 'users', user.uid)
        const profileSnap = await getDoc(profileRef)
        const savedProfile = profileSnap.exists() ? profileSnap.data() : {}
        const displayName = savedProfile.displayName || user.displayName || user.email?.split('@')[0] || 'Dockit user'
        const phone = savedProfile.phone || ''
        if (!cancelled) {
          setProfile({ displayName, phone })
          setProfileForm({ displayName, phone })
        }

        const purchasesRef = collection(db, 'users', user.uid, 'purchases')
        let existing = await getDocs(purchasesRef)
        if (existing.empty && !savedProfile.legacyMigrated) {
          let legacy = []
          try { legacy = JSON.parse(localStorage.getItem('returnradar-purchases') || '[]') } catch { legacy = [] }
          if (Array.isArray(legacy) && legacy.length) {
            const batch = writeBatch(db)
            legacy.forEach((purchase, index) => {
              const id = String(purchase.id ?? `legacy-${Date.now()}-${index}`)
              batch.set(doc(db, 'users', user.uid, 'purchases', id), {
                ...purchase, id, category: purchase.category || inferCategory(purchase.name), migratedAt: new Date().toISOString()
              })
            })
            await batch.commit()
            localStorage.removeItem('returnradar-purchases')
            await setDoc(profileRef, { displayName, phone, legacyMigrated: true }, { merge: true })
            existing = await getDocs(purchasesRef)
          }
        }
        if (cancelled) return
        setPurchases(existing.docs.map(snapshot => ({ ...snapshot.data(), id: snapshot.id })))
        setCloudReady(true)
        unsubscribePurchases = onSnapshot(purchasesRef, snapshot => {
          if (!cancelled) setPurchases(snapshot.docs.map(item => ({ ...item.data(), id: item.id })))
        }, error => {
          console.error('Firestore purchase listener failed:', error)
          if (!cancelled) setAuthError('Could not sync purchases. Check your Firebase Firestore rules and connection.')
        })
        const obligationsRef = collection(db, 'users', user.uid, 'financialObligations')
        unsubscribeObligations = onSnapshot(obligationsRef, snapshot => {
          if (!cancelled) setFinancialObligations(snapshot.docs.map(item => ({ ...item.data(), id: item.id })))
        }, error => {
          console.error('Firestore financial reminders listener failed:', error)
        })
        if (!profileSnap.exists()) await setDoc(profileRef, { displayName, phone, email: user.email || '', createdAt: new Date().toISOString() }, { merge: true })
      } catch (error) {
        console.error('Account data loading failed:', error)
        if (!cancelled) setAuthError('Could not load your account data. Check your Firebase configuration and Firestore rules.')
      }
    }
    loadAccount()
    return () => { cancelled = true; unsubscribePurchases(); unsubscribeObligations() }
  }, [user])

  const submitAuth = async (event) => {
    event.preventDefault()
    setAuthError('')
    setAuthLoading(true)
    try {
      if (authMode === 'signup') {
        const credential = await createUserWithEmailAndPassword(auth, authForm.email.trim(), authForm.password)
        const displayName = authForm.name.trim() || 'Dockit user'
        await updateProfile(credential.user, { displayName })
        await setDoc(doc(db, 'users', credential.user.uid), {
          displayName, email: credential.user.email || '', phone: authForm.phone.trim(), createdAt: new Date().toISOString()
        }, { merge: true })
      } else {
        await signInWithEmailAndPassword(auth, authForm.email.trim(), authForm.password)
      }
    } catch (error) {
      setAuthError(authErrorMessage(error.code))
    } finally { setAuthLoading(false) }
  }

  const googleLogin = async () => {
    setAuthError('')
    setAuthLoading(true)
    try {
      const credential = await signInWithPopup(auth, new GoogleAuthProvider())
      await setDoc(doc(db, 'users', credential.user.uid), {
        displayName: credential.user.displayName || '', email: credential.user.email || '',
        photoURL: credential.user.photoURL || '', lastLoginAt: new Date().toISOString()
      }, { merge: true })
    } catch (error) {
      setAuthError(authErrorMessage(error.code))
    } finally { setAuthLoading(false) }
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    if (!user) return
    setProfileSaving(true)
    try {
      const displayName = profileForm.displayName.trim() || 'Dockit user'
      await updateProfile(user, { displayName })
      await setDoc(doc(db, 'users', user.uid), { displayName, phone: profileForm.phone.trim(), email: user.email || '' }, { merge: true })
      setProfile({ displayName, phone: profileForm.phone.trim() })
      setProfileModal(false)
    } catch (error) { console.error('Profile update failed:', error); alert('Could not update your profile. Please check your connection and try again.') }
    finally { setProfileSaving(false) }
  }

  const logout = async () => {
    await signOut(auth)
    setActivePage('Dashboard')
  }

  const activePurchases = purchases.filter(p => !p.returned)

  const stats = useMemo(() => {
    const returnActive = activePurchases.filter(p => {
      const d = daysLeft(getReturnDate(p))
      return d !== null && d >= 0
    })
    const urgent = returnActive.filter(p => daysLeft(getReturnDate(p)) <= 3)
    const warranties = activePurchases.filter(p => {
      const date = getWarrantyDate(p)
      return date && daysLeft(date) >= 0
    })
    return {
      total: purchases.length,
      urgent: urgent.length,
      returns: returnActive.length,
      warranties: warranties.length
    }
  }, [purchases])

  const upcoming = useMemo(() => {
    const productReminders = activePurchases.flatMap(p => getReminderEntries(p).flatMap(([type, date]) => {
      const days = daysLeft(date)
      return days !== null && days >= 0 && days <= 30
        ? [{ id: `${p.id}-${type}`, name: p.name, store: p.store, date, days, type, category: p.category }]
        : []
    }))
    const paymentReminders = financialObligations.filter(item => item.status !== 'paid' && item.dueDate).flatMap(item => {
      const days = daysLeft(item.dueDate)
      return days !== null && days <= 30
        ? [{ id: `payment-${item.id}`, name: item.name, store: item.provider || 'Financial payment', date: item.dueDate, days, type: 'Payment', category: item.type }]
        : []
    })
    return [...productReminders, ...paymentReminders].sort((a, b) => a.days - b.days)
  }, [activePurchases, financialObligations])

  const filteredPurchases = purchases.filter(p => {
    const matchesSearch = `${p.name} ${p.store} ${p.platform || ''} ${p.brand || ''} ${p.manufacturer || ''} ${p.category || ''}`.toLowerCase()
      .includes(search.toLowerCase())

    if (filter === 'All') return matchesSearch
    if (filter === 'Active') return matchesSearch && !p.returned
    if (filter === 'Returned') return matchesSearch && p.returned
    if (filter === 'Return expired') {
      return matchesSearch && !p.returned &&
        daysLeft(getReturnDate(p)) < 0
    }
    if (filter === 'Warranty active') {
      return matchesSearch && !p.returned &&
        getWarrantyDate(p) && daysLeft(getWarrantyDate(p)) >= 0
    }
    return matchesSearch
  })

  const openAddModal = (selectedMode = 'manual') => {
    setForm(selectedMode === 'scan' ? { ...initialForm, currency, date: '' } : { ...initialForm, currency })
    setEditingId(null)
    setMode(selectedMode)
    setOcrMessage('')
    setModal(true)
  }

  const openEditModal = (item) => {
    const next = { ...initialForm }
    Object.keys(next).forEach(key => {
      if (key === 'additionalDetails') next[key] = item[key] || {}
      else if (item[key] !== undefined && item[key] !== null) next[key] = String(item[key])
    })
    setForm(next)
    setEditingId(item.id)
    setMode('manual')
    setOcrMessage('')
    setModal(true)
  }

 
const handleSave = async (e) => {
  e.preventDefault()

  if (!form.name.trim() || !form.date || !user) return

  // Prevent multiple submissions while a save is in progress.
  if (purchaseSavingRef.current) return

  purchaseSavingRef.current = true
  setPurchaseSaving(true)

  const numberFields = [
    'price', 'unitPrice', 'subtotal', 'discount', 'tax',
    'quantity', 'returnDays', 'warrantyMonths'
  ]

  const existing = purchases.find(
    p => String(p.id) === String(editingId)
  )

  const item = {
    ...form,
    id: String(editingId || Date.now()),
    name: form.name.trim(),
    store: form.store.trim() || 'Not specified',
    returned: existing?.returned || false,
    receipt: editingId ? existing?.receipt : mode === 'scan'
  }

  numberFields.forEach(key => {
    item[key] = form[key] === '' ? null : Number(form[key])
  })

  if (!item.category || !CATEGORIES.includes(item.category)) {
    item.category = inferCategory(item.name)
  }

  try {
    await setDoc(
      doc(db, 'users', user.uid, 'purchases', String(item.id)),
      item
    )

    // Do not manually update purchases here.
    // The Firestore onSnapshot listener handles the UI update.

    setModal(false)
    setForm({ ...initialForm, currency })

  } catch (error) {
    console.error('Purchase save failed:', error)
    setOcrMessage(
      'Could not save this purchase to your cloud account. Please check your connection and try again.'
    )
  } finally {
    purchaseSavingRef.current = false
    setPurchaseSaving(false)
  }
}


  const handleReceipt = async (file) => {
    if (!file) return

    setOcrLoading(true)
    setOcrMessage('Analysing your receipt with AI...')

    try {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/bmp', 'application/pdf']
      if (!allowedTypes.includes(file.type)) {
        throw new Error('Please upload a JPG, PNG, WEBP, or BMP image.')
      }

      const payload = new FormData()
      payload.append('receipt', file)

      const response = await fetch('/api/extract-receipt', {
        method: 'POST',
        body: payload
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(result.error || 'Receipt analysis failed. Please try again.')
      }

      const extracted = result.data || {}
      const hasText = value => value !== null && value !== undefined && value !== ''
      const validDate = value => {
        if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
        const date = new Date(`${value}T12:00:00`)
        return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
      }
      const validNumber = value => Number.isFinite(Number(value)) && Number(value) >= 0

      const fieldMap = {
        name: 'productName', category: 'category', productType: 'productType', store: 'seller', platform: 'platform', brand: 'brand', manufacturer: 'manufacturer', publisher: 'publisher', distributor: 'distributor',
        model: 'model', sku: 'sku', serialNumber: 'serialNumber', batchLotNumber: 'batchLotNumber', quantity: 'quantity', unit: 'unit', currency: 'currency', price: 'totalPaid', unitPrice: 'unitPrice', subtotal: 'subtotal', discount: 'discount', tax: 'tax',
        paymentMethod: 'paymentMethod', orderId: 'orderId', invoiceNumber: 'invoiceNumber', date: 'purchaseDate', deliveryDate: 'deliveryDate', packagingDate: 'packagingDate', manufactureDate: 'manufactureDate', expiryDate: 'expiryDate', bestBeforeDate: 'bestBeforeDate', useByDate: 'useByDate',
        returnDays: 'returnPeriodDays', returnDeadline: 'returnDeadline', warrantyMonths: 'warrantyMonths', warrantyStartDate: 'warrantyStartDate', warrantyExpiry: 'warrantyExpiry', warrantyProvider: 'warrantyProvider', warrantyType: 'warrantyType', condition: 'condition'
      }
      const dateKeys = new Set(['date', 'deliveryDate', 'packagingDate', 'manufactureDate', 'expiryDate', 'bestBeforeDate', 'useByDate', 'returnDeadline', 'warrantyStartDate', 'warrantyExpiry'])
      const numberKeys = new Set(['quantity', 'price', 'unitPrice', 'subtotal', 'discount', 'tax', 'returnDays', 'warrantyMonths'])
      const nextValues = {}
      Object.entries(fieldMap).forEach(([formKey, extractedKey]) => {
        const value = extracted[extractedKey]
        if (!hasText(value)) return
        if (dateKeys.has(formKey) && !validDate(value)) return
        if (numberKeys.has(formKey) && !validNumber(value)) return
        if (typeof value === 'string' || typeof value === 'number') nextValues[formKey] = String(value)
      })
      nextValues.additionalDetails = extracted.additionalDetails && typeof extracted.additionalDetails === 'object' ? extracted.additionalDetails : {}
      nextValues.notes = Array.isArray(extracted.notes) ? extracted.notes.join(' ') : ''
      setForm(prev => ({ ...prev, ...Object.fromEntries(Object.entries(nextValues).filter(([key, value]) => key === 'additionalDetails' || value !== '')) }))

      const found = Object.entries(nextValues).filter(([key, value]) => key !== 'additionalDetails' && value !== '').length
      const unavailable = Array.isArray(extracted.notes) ? extracted.notes.filter(Boolean) : []
      setOcrMessage(
        found >= 3
          ? `AI extraction complete. Found ${found} fields. Please review everything before saving.${unavailable.length ? ` Note: ${unavailable.join(' ')}` : ''}`
          : `Receipt analysed, but only ${found} fields could be identified confidently. Please review the form and fill in anything missing.${unavailable.length ? ` ${unavailable.join(' ')}` : ''}`
      )
    } catch (error) {
      console.error('Receipt extraction error:', error)
      setOcrMessage(error.message || 'Could not analyse this receipt. You can enter the details manually.')
    } finally {
      setOcrLoading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const deletePurchase = async (id) => {
    if (!user || !window.confirm('Delete this purchase permanently?')) return
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'purchases', String(id)))
      setPurchases(prev => prev.filter(p => String(p.id) !== String(id)))
    } catch (error) { console.error(error); alert('Could not delete this purchase. Please try again.') }
  }

  const toggleReturned = async (id) => {
    const purchase = purchases.find(p => String(p.id) === String(id))
    if (!purchase || !user) return
    const updated = { ...purchase, returned: !purchase.returned }
    try {
      await setDoc(doc(db, 'users', user.uid, 'purchases', String(id)), updated, { merge: true })
      setPurchases(prev => prev.map(p => String(p.id) === String(id) ? updated : p))
    } catch (error) { console.error(error); alert('Could not update this purchase. Please try again.') }
  }

    const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Financial Hub', icon: TrendingUp },
    { name: 'My Purchases', icon: Package },
    { name: 'Warranty Tracker', icon: ShieldCheck },
    { name: 'Reminders', icon: Bell }
  ]

  const navigate = (name) => {
    setActivePage(name)
    setMobileMenu(false)
    setSearch('')
    setFilter('All')
  }

  const getDeadlineStatus = (date) => {
    const days = daysLeft(date)
    if (days < 0) return { label: 'Expired', color: 'expired' }
    if (days <= 3) return { label: `${days} days left`, color: 'urgent' }
    if (days <= 7) return { label: `${days} days left`, color: 'warning' }
    return { label: `${days} days left`, color: 'safe' }
  }

  const pageTitle = activePage === 'Dashboard'
    ? 'Overview'
    : activePage

  if (!authReady) return <div className="auth-loading"><LoaderCircle className="spinner" size={28} /><span>Loading Dockit...</span></div>
  if (!user) return <AuthScreen mode={authMode} setMode={value => { setAuthMode(value); setAuthError('') }} form={authForm} setForm={setAuthForm} onSubmit={submitAuth} onGoogle={googleLogin} loading={authLoading} error={authError} />
  if (!cloudReady) return <div className="auth-loading"><LoaderCircle className="spinner" size={28} /><span>Loading your purchases...</span>{authError && <p>{authError}</p>}</div>

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><FileText size={23} strokeWidth={2.4} /></div>
          <div>
            <div className="brand-name">dockit</div>
            <div className="brand-subtitle">PURCHASES, PROTECTED</div>
          </div>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="nav-list">
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${activePage === name ? 'nav-active' : ''}`}
              onClick={() => navigate(name)}
            >
              <Icon size={19} />
              <span>{name}</span>
              {name === 'Reminders' && upcoming.length > 0 &&
                <span className="nav-count">{upcoming.length}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <div className="promo-icon"><Sparkles size={18} /></div>
            <strong>Stay one step ahead.</strong>
            <p>Keep every purchase and deadline in one place.</p>
            <button onClick={() => openAddModal('scan')}>
              Scan a receipt <ArrowUpRight size={15} />
            </button>
          </div>
          <div className="user-profile account-profile">
            <div className="avatar">{(profile.displayName || user.email || 'U').slice(0, 1).toUpperCase()}</div>
            <div className="account-profile-info">
              <strong>{profile.displayName || user.displayName || 'My account'}</strong>
              <span>{user.email}</span>
              <button onClick={() => { setProfileForm(profile); setProfileModal(true) }}>Edit profile</button>
              <button onClick={logout}>Sign out</button>
            </div>
          </div>
        </div>
      </aside>

      {mobileMenu && <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenu(true)}>
            <Menu size={21} />
          </button>
          <div className="breadcrumb">Workspace <ChevronRight size={15} /> <strong>{pageTitle}</strong></div>
          <div className="topbar-right">
            <div className="today-label"><CalendarDays size={16} /> {formatDate(today())}</div>
            <label className="currency-picker" title={`Currency: ${CURRENCIES.find(item => item.code === currency)?.label || currency}. Select before entering amounts.`}><Globe size={15} /><select aria-label="Display currency" value={currency} onChange={e => setCurrency(e.target.value)}>{CURRENCIES.map(item => <option key={item.code} value={item.code}>{item.code}</option>)}</select></label>
            <button className="icon-button" title="Reminders" onClick={() => navigate('Reminders')}>
              <Bell size={19} />
              {upcoming.length > 0 && <span className="notification-dot" />}
            </button>
            <div className="top-avatar">{(profile.displayName || user.email || 'U').slice(0, 1).toUpperCase()}</div>
          </div>
        </header>

        <div className="page-content">
          <div className="welcome-row">
            <div>
              <div className="eyebrow">YOUR PURCHASES, PROTECTED</div>
              <h1>{activePage === 'Dashboard' ? 'Good to see you.' : pageTitle}</h1>
              <p className="page-description">
                {activePage === 'Dashboard'
                  ? 'Stay on top of your returns and warranties, all in one place.'
                  : activePage === 'Warranty Tracker'
                    ? 'Keep track of every product warranty before it expires.'
                    : activePage === 'Reminders'
                      ? 'Never miss an important purchase deadline.'
                      : activePage === 'Financial Hub'
                        ? 'Plan your income, track spending, manage payment due dates and review your financial progress.'
                        : activePage === 'My Purchases'
                          ? 'Every purchase, receipt and return window, organized in one place.'
                          : 'Keep track of every product warranty before it expires.'}
              </p>
            </div>
            <div className="header-actions">
              <button className="secondary-button" onClick={() => openAddModal('scan')}>
                <ScanLine size={17} /> Scan receipt
              </button>
              <button className="primary-button" onClick={() => openAddModal('manual')}>
                <Plus size={18} /> Add purchase
              </button>
            </div>
          </div>

          {activePage === 'Dashboard' && (
            <>
              <section className="stats-grid">
                <StatCard icon={Package} label="Total purchases" value={stats.total} note="Across your records" tone="blue" />
                <StatCard icon={AlertTriangle} label="Urgent returns" value={stats.urgent} note="Due within 3 days" tone="orange" />
                <StatCard icon={RotateCcw} label="Active return windows" value={stats.returns} note="Still eligible to return" tone="purple" />
                <StatCard icon={ShieldCheck} label="Active warranties" value={stats.warranties} note="Coverage still active" tone="green" />
              </section>

              <section className="dashboard-grid">
                <div className="panel deadlines-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Upcoming deadlines</h2>
                      <p>What needs your attention next</p>
                    </div>
                    <button className="text-link" onClick={() => navigate('Reminders')}>
                      View all <ArrowUpRight size={15} />
                    </button>
                  </div>
                  {upcoming.length === 0 ? (
                    <EmptyState icon={CheckCircle2} title="You're all caught up!" description="No upcoming deadlines in the next 30 days." />
                  ) : (
                    <div className="deadline-list">
                      {upcoming.slice(0, 5).map(item => (
                        <div className="deadline-row" key={item.id}>
                          <div className={`deadline-icon ${item.type === 'Return' ? 'return-icon' : item.type === 'Warranty' ? 'warranty-icon' : 'expiry-icon'}`}>
                            {item.type === 'Return' ? <RotateCcw size={19} /> : item.type === 'Warranty' ? <ShieldCheck size={19} /> : item.type === 'Payment' ? <TrendingUp size={19} /> : <CalendarDays size={19} />}
                          </div>
                          <div className="deadline-info">
                            <strong>{item.name}</strong>
                            <span>{item.store} · {item.type} {item.type === 'Payment' ? 'due date' : 'deadline'}</span>
                          </div>
                          <div className="deadline-date">
                            <span className={`deadline-badge ${getDeadlineStatus(item.date).color}`}>
                              {item.days < 0 ? `Overdue by ${Math.abs(item.days)} day(s)` : item.days === 0 ? 'Due today' : `${item.days} days left`}
                            </span>
                            <small>{formatDate(item.date)}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="panel quick-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Quick actions</h2>
                      <p>Manage your purchases faster</p>
                    </div>
                    <Sparkles size={19} className="sparkle-icon" />
                  </div>
                  <button className="quick-action" onClick={() => openAddModal('scan')}>
                    <div className="quick-icon scan-bg"><ScanLine size={20} /></div>
                    <div><strong>Scan a receipt</strong><span>Extract purchase details</span></div>
                    <ChevronRight size={18} />
                  </button>
                  <button className="quick-action" onClick={() => openAddModal('manual')}>
                    <div className="quick-icon add-bg"><Plus size={20} /></div>
                    <div><strong>Add manually</strong><span>Enter purchase details</span></div>
                    <ChevronRight size={18} />
                  </button>
                  <button className="quick-action" onClick={() => navigate('Warranty Tracker')}>
                    <div className="quick-icon warranty-bg"><ShieldCheck size={20} /></div>
                    <div><strong>Check warranties</strong><span>Review active coverage</span></div>
                    <ChevronRight size={18} />
                  </button>
                  <div className="quick-tip">
                    <TrendingUp size={17} />
                    <span>Tip: Add your receipts right after shopping to keep every deadline covered.</span>
                  </div>
                </div>
              </section>
            </>
          )}

          {activePage === 'Financial Hub' && <FinancialHub user={user} purchases={purchases} onPurchaseUpdate={setPurchases} currency={currency} />}

          {(activePage === 'My Purchases' || activePage === 'Warranty Tracker' || activePage === 'Reminders') && (
            <section className="panel purchases-panel">
              <div className="panel-heading purchase-heading">
                <div>
                  <h2>
                    {activePage === 'My Purchases' ? 'All purchases' :
                      activePage === 'Warranty Tracker' ? 'Warranty coverage' : 'All reminders'}
                  </h2>
                  <p>
                    {activePage === 'Warranty Tracker'
                      ? 'Products with a recorded warranty period'
                      : activePage === 'Reminders'
                        ? 'Return and warranty deadlines coming up'
                        : `${purchases.length} purchases recorded`}
                  </p>
                </div>
                <div className="search-box">
                  <Search size={17} />
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search purchases..." />
                </div>
              </div>

              {activePage === 'My Purchases' && (
                <div className="filter-row">
                  {['All', 'Active', 'Returned', 'Return expired', 'Warranty active'].map(f => (
                    <button key={f} className={`filter-chip ${filter === f ? 'filter-active' : ''}`} onClick={() => setFilter(f)}>
                      {f}
                    </button>
                  ))}
                </div>
              )}

              {activePage === 'Reminders' ? (
                <div className="deadline-list full-deadline-list">
                  {upcoming.filter(item => `${item.name} ${item.store}`.toLowerCase().includes(search.toLowerCase())).length === 0
                    ? <EmptyState icon={Bell} title="No upcoming reminders" description="Your upcoming return, warranty, product-date and bill-payment reminders will appear here." />
                    : upcoming.filter(item => `${item.name} ${item.store}`.toLowerCase().includes(search.toLowerCase())).map(item => (
                      <div className="deadline-row" key={item.id}>
                        <div className={`deadline-icon ${item.type === 'Return' ? 'return-icon' : item.type === 'Warranty' ? 'warranty-icon' : 'expiry-icon'}`}>
                          {item.type === 'Return' ? <RotateCcw size={19} /> : item.type === 'Warranty' ? <ShieldCheck size={19} /> : item.type === 'Payment' ? <TrendingUp size={19} /> : <CalendarDays size={19} />}
                        </div>
                        <div className="deadline-info"><strong>{item.name}</strong><span>{item.store} · {item.type} {item.type === 'Payment' ? 'due date' : 'deadline'}</span></div>
                        <div className="deadline-date"><span className={`deadline-badge ${getDeadlineStatus(item.date).color}`}>{item.days < 0 ? `Overdue by ${Math.abs(item.days)} day(s)` : item.days === 0 ? 'Due today' : `${item.days} days left`}</span><small>{formatDate(item.date)}</small></div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="purchase-list">
                  {activePage === 'My Purchases' ? CATEGORIES.map(category => {
                    const categoryItems = filteredPurchases.filter(p => (p.category || inferCategory(p.name)) === category)
                    if (!categoryItems.length) return null
                    return <section className="category-section" key={category}>
                      <div className="category-heading"><strong>{category}</strong><span>{categoryItems.length} {categoryItems.length === 1 ? 'purchase' : 'purchases'}</span></div>
                      {categoryItems.map(item => <PurchaseCard key={item.id} item={item} formatDate={formatDate} getDeadlineStatus={getDeadlineStatus} onEdit={openEditModal} onDelete={deletePurchase} onToggle={toggleReturned} />)}
                    </section>
                  }) : filteredPurchases.filter(p => activePage !== 'Warranty Tracker' || getWarrantyDate(p)).map(item => (
                    <PurchaseCard key={item.id} item={item} formatDate={formatDate} getDeadlineStatus={getDeadlineStatus} onEdit={openEditModal} onDelete={deletePurchase} onToggle={toggleReturned} />
                  ))}
                  {filteredPurchases.filter(p => activePage !== 'Warranty Tracker' || getWarrantyDate(p)).length === 0 && <EmptyState icon={ShoppingBag} title="No purchases found" description="Try changing your search or add a new purchase." />}
                </div>
              )}
            </section>
          )}

          <footer className="footer">
            <span>© 2026 Dockit</span>
            <span>Purchases protected. Money organised.</span>
          </footer>
        </div>
      </main>

      {profileModal && (
        <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setProfileModal(false) }}>
          <div className="modal-card profile-modal">
            <div className="modal-header"><div><div className="eyebrow">YOUR ACCOUNT</div><h2>Edit profile</h2><p>Update the details associated with your Dockit account.</p></div><button className="icon-button" onClick={() => setProfileModal(false)}><X size={20} /></button></div>
            <form onSubmit={saveProfile} className="purchase-form">
              <label className="form-field">Display name<input required value={profileForm.displayName} onChange={e => setProfileForm({ ...profileForm, displayName: e.target.value })} /></label>
              <label className="form-field" style={{ marginTop: 14 }}>Email address<input value={user.email || ''} disabled /></label>
              <label className="form-field" style={{ marginTop: 14 }}>Phone number (optional)<input type="tel" value={profileForm.phone} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} placeholder="Add a contact number" /></label>
              <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setProfileModal(false)}>Cancel</button><button className="primary-button" disabled={profileSaving}>{profileSaving ? 'Saving...' : 'Save profile'}</button></div>
            </form>
          </div>
        </div>
      )}

      {modal && (
        <div className="modal-backdrop" onMouseDown={e => {
          if (e.target === e.currentTarget) setModal(false)
        }}>
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <div className="eyebrow">PURCHASE MANAGEMENT</div>
                <h2>{editingId ? 'Edit purchase' : 'Add a purchase'}</h2>
                <p>Keep your purchase and protection details together.</p>
              </div>
              <button className="icon-button" onClick={() => setModal(false)}><X size={20} /></button>
            </div>

            {!editingId && (
              <div className="mode-tabs">
                <button className={mode === 'manual' ? 'mode-active' : ''} onClick={() => { setMode('manual'); setOcrMessage('') }}>
                  <Plus size={17} /> Manual entry
                </button>
                <button className={mode === 'scan' ? 'mode-active' : ''} onClick={() => { setMode('scan'); setOcrMessage('') }}>
                  <ScanLine size={17} /> Scan receipt
                </button>
              </div>
            )}

            {mode === 'scan' && !editingId && (
              <div className="scanner-section">
                <div className="upload-zone" onClick={() => !ocrLoading && fileRef.current?.click()}>
                  <div className="upload-icon"><Upload size={25} /></div>
                  <strong>{ocrLoading ? 'Scanning receipt...' : 'Upload your receipt'}</strong>
                  <span>Choose a JPG, PNG, WEBP, BMP image or PDF document</span>
                  <small>AI analyses the receipt securely through the Dockit backend.</small>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/bmp,application/pdf,.pdf"
                    hidden
                    onChange={e => handleReceipt(e.target.files?.[0])}
                  />
                  {ocrLoading && <LoaderCircle className="spinner" size={21} />}
                </div>
                {ocrMessage && <div className="ocr-message"><FileText size={16} /> {ocrMessage}</div>}
              </div>
            )}

            <form className="purchase-form" onSubmit={handleSave}>
              <div className="form-section-title"><ShoppingBag size={17} /> PRODUCT & PURCHASE DETAILS</div>
              <div className="form-grid">
                <label className="form-field full-field">Product name *<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Product or item name" /></label>
                <label className="form-field">Category<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
                <label className="form-field">Spending purpose *<select required value={form.spendingPurpose || ''} onChange={e => setForm({ ...form, spendingPurpose: e.target.value })}><option value="">Choose purpose</option><option value="Essential">Essential</option><option value="Planned">Planned</option><option value="Discretionary">Discretionary / unplanned</option></select></label>
                <label className="form-field">Budget allocation *<select required value={form.budgetGroup || ''} onChange={e => setForm({ ...form, budgetGroup: e.target.value })}><option value="">Choose allocation</option><option value="essentials">Food & essential utilities</option><option value="housing">Housing & fixed bills</option><option value="transport">Transport & lifestyle</option><option value="savings">Savings & investments</option><option value="obligations">Financial obligations</option><option value="discretionary">Discretionary spending</option></select></label>
                <label className="form-field">Product type<input value={form.productType} onChange={e => setForm({ ...form, productType: e.target.value })} placeholder="e.g. smartphone, dairy" /></label>
                <label className="form-field">Seller / Merchant<input value={form.store} onChange={e => setForm({ ...form, store: e.target.value })} placeholder="Who sold the item?" /></label>
                <label className="form-field">Selling platform<input value={form.platform} onChange={e => setForm({ ...form, platform: e.target.value })} placeholder="e.g. Amazon, Flipkart" /></label>
                <label className="form-field">Brand<input value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} placeholder="Consumer-facing brand" /></label>
                <label className="form-field">Manufacturer<input value={form.manufacturer} onChange={e => setForm({ ...form, manufacturer: e.target.value })} /></label>
                <label className="form-field">Publisher<input value={form.publisher} onChange={e => setForm({ ...form, publisher: e.target.value })} /></label>
                <label className="form-field">Distributor<input value={form.distributor} onChange={e => setForm({ ...form, distributor: e.target.value })} /></label>
                <label className="form-field">Model<input value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} /></label>
                <label className="form-field">SKU / Product code<input value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} /></label>
                <label className="form-field">Serial number<input value={form.serialNumber} onChange={e => setForm({ ...form, serialNumber: e.target.value })} /></label>
                <label className="form-field">Batch / Lot number<input value={form.batchLotNumber} onChange={e => setForm({ ...form, batchLotNumber: e.target.value })} /></label>
                <label className="form-field">Quantity<input type="number" min="0" step="any" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} /></label>
                <label className="form-field">Unit<input value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} placeholder="pcs, kg, L..." /></label>
                <label className="form-field">Total paid<input type="number" min="0" step="any" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></label>
                <label className="form-field">Currency<select value={form.currency || currency} onChange={e => setForm({ ...form, currency: e.target.value })}>{CURRENCIES.map(item => <option key={item.code} value={item.code}>{item.code} — {item.label}</option>)}</select></label>
                <label className="form-field">Unit price<input type="number" min="0" step="any" value={form.unitPrice} onChange={e => setForm({ ...form, unitPrice: e.target.value })} /></label>
                <label className="form-field">Subtotal<input type="number" min="0" step="any" value={form.subtotal} onChange={e => setForm({ ...form, subtotal: e.target.value })} /></label>
                <label className="form-field">Discount<input type="number" min="0" step="any" value={form.discount} onChange={e => setForm({ ...form, discount: e.target.value })} /></label>
                <label className="form-field">Tax<input type="number" min="0" step="any" value={form.tax} onChange={e => setForm({ ...form, tax: e.target.value })} /></label>
                <label className="form-field">Payment method<input value={form.paymentMethod} onChange={e => setForm({ ...form, paymentMethod: e.target.value })} /></label>
                <label className="form-field">Order ID<input value={form.orderId} onChange={e => setForm({ ...form, orderId: e.target.value })} /></label>
                <label className="form-field">Invoice number<input value={form.invoiceNumber} onChange={e => setForm({ ...form, invoiceNumber: e.target.value })} /></label>
                <label className="form-field">Purchase date *<input required type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></label>
                <label className="form-field">Delivery date<input type="date" value={form.deliveryDate} onChange={e => setForm({ ...form, deliveryDate: e.target.value })} /></label>
              </div>

              <div className="form-section-title protection-title"><CalendarDays size={17} /> PRODUCT DATES & REMINDERS</div>
              <div className="form-grid">
                {[
                  ['packagingDate', 'Packaging date'], ['manufactureDate', 'Manufacture date'], ['expiryDate', 'Expiry date'], ['bestBeforeDate', 'Best-before date'], ['useByDate', 'Use-by date'], ['returnDeadline', 'Return deadline'], ['warrantyStartDate', 'Warranty start date'], ['warrantyExpiry', 'Warranty expiry date']
                ].map(([key, label]) => <label className="form-field" key={key}>{label}<input type="date" value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} /></label>)}
                <label className="form-field">Return period (days)<input type="number" min="0" max="3650" value={form.returnDays} onChange={e => setForm({ ...form, returnDays: e.target.value })} /></label>
                <label className="form-field">Warranty duration (months)<input type="number" min="0" max="600" value={form.warrantyMonths} onChange={e => setForm({ ...form, warrantyMonths: e.target.value })} /></label>
                <label className="form-field">Warranty provider<input value={form.warrantyProvider} onChange={e => setForm({ ...form, warrantyProvider: e.target.value })} /></label>
                <label className="form-field">Warranty type<input value={form.warrantyType} onChange={e => setForm({ ...form, warrantyType: e.target.value })} placeholder="Manufacturer / extended" /></label>
                <label className="form-field">Product condition<input value={form.condition} onChange={e => setForm({ ...form, condition: e.target.value })} placeholder="New, refurbished..." /></label>
                <label className="form-field full-field">Additional notes<textarea rows="2" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></label>
              </div>
              {Object.keys(form.additionalDetails || {}).length > 0 && <div className="extracted-details"><strong>Other details extracted by AI</strong>{Object.entries(form.additionalDetails).map(([key, value]) => <div key={key}><span>{key}</span><b>{String(value)}</b></div>)}</div>}
              <div className="deadline-preview">
                <div><RotateCcw size={16} /><span>Return deadline</span><strong>{form.returnDeadline ? formatDate(form.returnDeadline) : form.date && Number(form.returnDays) > 0 ? formatDate(addDays(form.date, Number(form.returnDays))) : 'Not specified'}</strong></div>
                <div><ShieldCheck size={16} /><span>Warranty expires</span><strong>{form.warrantyExpiry ? formatDate(form.warrantyExpiry) : form.date && Number(form.warrantyMonths) > 0 ? formatDate(addMonths(form.date, Number(form.warrantyMonths))) : 'Not specified'}</strong></div>
              </div>

              <div className="form-actions">
                <button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit"  className="primary-button"  disabled={purchaseSaving}>  <CheckCircle2 size={17} />  {purchaseSaving ? 'Saving...' : editingId ? 'Save changes' : 'Save purchase'} </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function authErrorMessage(code) {
  const messages = {
    'auth/email-already-in-use': 'An account already exists with this email. Try logging in instead.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/weak-password': 'Choose a password with at least 6 characters.',
    'auth/invalid-credential': 'Email or password is incorrect. Please try again.',
    'auth/user-not-found': 'No account was found with this email. Please sign up first.',
    'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
    'auth/unauthorized-domain': 'This website domain is not authorized in Firebase Authentication settings.',
    'auth/operation-not-allowed': 'This sign-in method is not enabled in your Firebase project.'
  }
  return messages[code] || 'Authentication failed. Please try again.'
}

function AuthScreen({ mode, setMode, form, setForm, onSubmit, onGoogle, loading, error }) {
  const signup = mode === 'signup'
  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand"><div className="brand-mark"><FileText size={23} strokeWidth={2.4} /></div><div><div className="brand-name">dockit</div><div className="brand-subtitle">PURCHASES, PROTECTED</div></div></div>
        <div className="auth-heading"><div className="eyebrow">YOUR PURCHASES, PROTECTED</div><h1>{signup ? 'Create your account' : 'Welcome back'}</h1><p>{signup ? 'Create a personal space for your purchases and reminders.' : 'Sign in to access your purchases and reminders.'}</p></div>
        <button type="button" className="google-button" onClick={onGoogle} disabled={loading}><Globe size={18} /> Continue with Google</button>
        <div className="auth-divider"><span>or continue with email</span></div>
        <form onSubmit={onSubmit} className="auth-form">
          {signup && <label className="form-field">Your name<input required autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="How should we address you?" /></label>}
          <label className="form-field">Email address<input required type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
          {signup && <label className="form-field">Phone number (optional)<input type="tel" autoComplete="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="Your contact number" /></label>}
          <label className="form-field">Password<input required type="password" minLength={6} autoComplete={signup ? 'new-password' : 'current-password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder={signup ? 'At least 6 characters' : 'Enter your password'} /></label>
          {error && <div className="auth-error">{error}</div>}
          <button className="primary-button auth-submit" disabled={loading}>{loading ? 'Please wait...' : signup ? 'Create account' : 'Log in'}</button>
        </form>
        <p className="auth-switch">{signup ? 'Already have an account?' : "Don't have an account?"} <button onClick={() => setMode(signup ? 'login' : 'signup')}>{signup ? 'Log in' : 'Sign up'}</button></p>
        <p className="auth-footnote">Your purchase records are private to your account.</p>
      </section>
    </main>
  )
}

function StatCard({ icon: Icon, label, value, note, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={20} /></div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  )
}

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon size={24} /></div>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  )
}

function PurchaseCard({ item, formatDate, getDeadlineStatus, onEdit, onDelete, onToggle }) {
  const reminders = getReminderEntries(item)
  const identity = [item.store && `Seller: ${item.store}`, item.platform && `Platform: ${item.platform}`, item.brand && `Brand: ${item.brand}`, item.manufacturer && `Made by: ${item.manufacturer}`, item.publisher && `Publisher: ${item.publisher}`].filter(Boolean)
  return (
    <div className={`purchase-card ${item.returned ? 'purchase-returned' : ''}`}>
      <div className="product-symbol"><ShoppingBag size={22} /></div>
      <div className="purchase-main">
        <div className="purchase-name-row"><strong>{item.name}</strong>{item.returned && <span className="returned-label">Returned</span>}</div>
        <span className="purchase-store">{item.category || 'Other'} · Purchased {formatDate(item.date)}</span>
        {identity.length > 0 && <span className="purchase-identities">{identity.join(' · ')}</span>}
        {reminders.length > 0 && <div className="purchase-deadlines">{reminders.map(([type, date]) => <span key={type} className={`mini-deadline ${getDeadlineStatus(date).color}`}>{type}: {formatDate(date)}</span>)}</div>}
      </div>
      <div className="purchase-price">{formatMoney(item.price, item.currency || currency)}</div>
      <div className="purchase-actions">
        <button title="Edit" onClick={() => onEdit(item)}><FileText size={16} /></button>
        <button title={item.returned ? 'Mark active' : 'Mark returned'} onClick={() => onToggle(item.id)}><CheckCircle2 size={16} /></button>
        <button title="Delete" onClick={() => onDelete(item.id)}><Trash2 size={16} /></button>
      </div>
    </div>
  )
}

export default App
