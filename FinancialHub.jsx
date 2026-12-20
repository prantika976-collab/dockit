import { useEffect, useMemo, useState } from 'react'
import { collection, doc, getDoc, getDocs, setDoc, addDoc, deleteDoc, writeBatch } from 'firebase/firestore'
import { db } from './firebase'
import { Plus, Trash2, Save, TrendingUp, PiggyBank, ReceiptText, RefreshCw, CalendarClock, CircleCheck, FileText } from 'lucide-react'
import './FinancialHub.css'

const money = (value, currency = 'INR') => new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: currency === 'JPY' ? 0 : 2 }).format(Number(value || 0))
const monthKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
const monthLabel = key => new Date(`${key}-01T12:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
const monthlyAmount = row => {
  const n = Number(row.amount || 0)
  if (row.frequency === 'weekly') return n * 52 / 12
  if (row.frequency === 'quarterly') return n / 3
  if (row.frequency === 'half-yearly') return n / 6
  if (row.frequency === 'yearly') return n / 12
  return n
}
const incomeTypes = ['Salary', 'Business / professional income', 'Freelance / consulting', 'Rental income', 'Pension', 'Commission / incentives', 'Interest income', 'Dividend income', 'Investment gains (estimated)', 'Other income']
const budgetGroups = [
  { id: 'essentials', label: 'Food & essential utilities', items: ['Groceries & household supplies', 'Drinking water', 'Electricity bill', 'Water bill', 'Cooking gas / fuel', 'Milk / daily essentials', 'Domestic help', 'Waste collection', 'Other essential utilities'] },
  { id: 'housing', label: 'Housing & fixed bills', items: ['Rent / mortgage', 'Internet / broadband', 'Mobile / telephone bills', 'DTH / cable TV', 'Society / maintenance charges', 'Parking fees', 'Property-related charges', 'Subscriptions', 'Other fixed bills'] },
  { id: 'transport', label: 'Transport & lifestyle', items: ['Public transport', 'Fuel', 'Vehicle maintenance', 'Taxi / ride-hailing', 'Eating out / cafés', 'Weekend plans & entertainment', 'Travel / holidays', 'Personal care & grooming', 'Other lifestyle spending'] },
  { id: 'savings', label: 'Savings & investments', items: ['Emergency fund', 'General savings', 'Retirement savings', 'Mutual funds / SIPs', 'Stocks / bonds', 'Fixed deposits / recurring deposits', 'Other investments'] },
  { id: 'obligations', label: 'Financial obligations', items: ['Loan repayment', 'Credit card payment', 'Home / vehicle EMI', 'Insurance premiums', 'Health insurance', 'Life insurance', 'Taxes / tax provision', 'Education fees', 'Other obligations'] },
  { id: 'discretionary', label: 'Discretionary & unplanned spending', items: ['Clothing & accessories', 'Beauty & skincare', 'Electronics & gadgets', 'Home décor / non-essential items', 'Books / hobbies', 'Impulse / sale purchases', 'Gifts', 'Other discretionary spending'] }
]
const obligationTypes = ['Bill / utility', 'Rent / housing', 'Loan / EMI', 'Credit card / debt', 'Insurance premium', 'Investment / SIP', 'Taxation', 'Education fee', 'Subscription', 'Other recurring payment']
const groupForObligation = type => type === 'Investment / SIP' ? 'savings' : ['Loan / EMI', 'Credit card / debt', 'Insurance premium', 'Taxation', 'Education fee'].includes(type) ? 'obligations' : ['Rent / housing'].includes(type) ? 'housing' : 'essentials'
const makeAllocations = () => budgetGroups.map(group => ({ id: group.id, label: group.label, mode: 'fixed', items: group.items.map((label, index) => ({ id: `${group.id}-${index}`, label, amount: '', mode: 'fixed' })) }))
const blankPlan = key => ({ month: key, incomes: [{ id: `primary-${key}`, name: 'Primary income', type: 'Salary', amount: '', frequency: 'monthly', variable: false, required: true }], allocations: makeAllocations(), notes: '', rolloverToSavings: null, createdAt: new Date().toISOString() })
const periodRange = (month, type) => {
  const [year, monthNumber] = month.split('-').map(Number)
  let startMonth = monthNumber
  let count = 1
  if (type === 'quarterly') { startMonth = Math.floor((monthNumber - 1) / 3) * 3 + 1; count = 3 }
  if (type === 'half-yearly') { startMonth = monthNumber <= 6 ? 1 : 7; count = 6 }
  if (type === 'annual') { startMonth = 1; count = 12 }
  const start = `${year}-${String(startMonth).padStart(2, '0')}`
  const end = `${year}-${String(startMonth + count - 1).padStart(2, '0')}`
  return { start, end, label: count === 1 ? monthLabel(start) : `${monthLabel(start)} – ${monthLabel(end)}` }
}
const inRange = (date, start, end) => { const key = (date || '').slice(0, 7); return key >= start && key <= end }

export default function FinancialHub({ user, purchases, currency = 'INR' }) {
  const formatMoney = value => money(value, currency)
  const [month, setMonth] = useState(monthKey(new Date()))
  const [plan, setPlan] = useState(() => blankPlan(monthKey(new Date())))
  const [expenses, setExpenses] = useState([])
  const [allExpenses, setAllExpenses] = useState([])
  const [allPlans, setAllPlans] = useState([])
  const [obligations, setObligations] = useState([])
  const [previousPlan, setPreviousPlan] = useState(null)
  const [previousExpenses, setPreviousExpenses] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [showExpense, setShowExpense] = useState(false)
  const [showPlan, setShowPlan] = useState(false)
  const [showObligation, setShowObligation] = useState(false)
  const [reviewType, setReviewType] = useState('monthly')
  const [notice, setNotice] = useState('')
  const [expenseForm, setExpenseForm] = useState({ title: '', amount: '', date: `${month}-01`, group: 'essentials', purpose: 'Essential', notes: '' })
  const [obligationForm, setObligationForm] = useState({ name: '', type: 'Bill / utility', provider: '', reference: '', amount: '', principalOutstanding: '', interestRate: '', coverageAmount: '', expectedReturn: '', dueDate: `${month}-25`, startDate: '', maturityDate: '', penalty: '', frequency: 'monthly', paymentMethod: '', notes: '' })
  const [paymentDrafts, setPaymentDrafts] = useState({})

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoaded(false); setNotice('')
      try {
        const [planSnap, expenseSnap, plansSnap, obligationSnap] = await Promise.all([
          getDoc(doc(db, 'users', user.uid, 'monthlyPlans', month)),
          getDocs(collection(db, 'users', user.uid, 'monthlyExpenses')),
          getDocs(collection(db, 'users', user.uid, 'monthlyPlans')),
          getDocs(collection(db, 'users', user.uid, 'financialObligations'))
        ])
        const saved = planSnap.exists() ? planSnap.data() : blankPlan(month)
        const expensesData = expenseSnap.docs.map(d => ({ id: d.id, ...d.data() }))
        const plansData = plansSnap.docs.map(d => ({ id: d.id, ...d.data(), month: d.data().month || d.id }))
        const obligationData = obligationSnap.docs.map(d => ({ id: d.id, ...d.data() }))
        const previousDate = new Date(`${month}-01T12:00:00`); previousDate.setMonth(previousDate.getMonth() - 1)
        const prevMonthKey = monthKey(previousDate)
        const prevPlan = plansData.find(p => p.month === prevMonthKey) || null
        if (!active) return
        setPreviousPlan(prevPlan)
        setPreviousExpenses(expensesData.filter(x => (x.date || '').slice(0, 7) === prevMonthKey))
        setAllExpenses(expensesData); setAllPlans(plansData); setObligations(obligationData)
        setExpenses(expensesData.filter(x => (x.date || '').slice(0, 7) === month))
        setPlan({ ...blankPlan(month), ...saved, month, incomes: saved.incomes?.length ? saved.incomes : blankPlan(month).incomes, allocations: saved.allocations?.length ? saved.allocations : makeAllocations() })
        setShowPlan(!planSnap.exists())
        setExpenseForm(prev => ({ ...prev, date: `${month}-01` }))
        setObligationForm(prev => ({ ...prev, dueDate: `${month}-25` }))
      } catch (error) {
        console.error('Financial data loading failed:', error)
        if (active) setNotice('Could not load your financial data. Check your Firestore rules and connection.')
      } finally { if (active) setLoaded(true) }
    }
    load()
    return () => { active = false }
  }, [user.uid, month])

  const incomeTotal = useMemo(() => plan.incomes.reduce((sum, row) => sum + monthlyAmount(row), 0), [plan.incomes])
  const allocationRows = useMemo(() => plan.allocations.flatMap(group => group.items.map(item => ({ ...item, groupId: group.id, groupLabel: group.label, planned: item.amount === '' ? 0 : item.mode === 'percent' ? incomeTotal * Number(item.amount) / 100 : Number(item.amount) }))), [plan.allocations, incomeTotal])
  const plannedTotal = allocationRows.reduce((sum, row) => sum + row.planned, 0)
  const monthPurchases = purchases.filter(p => (p.date || '').slice(0, 7) === month)
  const actualPurchaseTotal = monthPurchases.filter(p => p.refundStatus !== 'received').reduce((sum, p) => sum + Number(p.price || 0), 0)
  const refundTotal = monthPurchases.filter(p => p.refundStatus === 'received').reduce((sum, p) => sum + Number(p.refundedAmount ?? 0), 0)
  const actualExpenseTotal = expenses.reduce((sum, x) => sum + Number(x.amount || 0), 0)
  const actualTotal = actualPurchaseTotal + actualExpenseTotal
  const savingsPlanned = allocationRows.filter(x => x.groupId === 'savings').reduce((sum, x) => sum + x.planned, 0)
  const savingsActual = expenses.filter(x => x.group === 'savings').reduce((sum, x) => sum + Number(x.amount || 0), 0)
  const unplannedPurchases = monthPurchases.filter(p => p.refundStatus !== 'received' && p.spendingPurpose === 'Discretionary')
  const unplannedTotal = unplannedPurchases.reduce((sum, p) => sum + Number(p.price || 0), 0)
  const totalRemaining = incomeTotal - actualTotal
  const groupActual = [...budgetGroups, { id: 'unassigned', label: 'Unassigned / older purchases', items: [] }].map(group => {
    const purchasesInGroup = monthPurchases.filter(p => p.refundStatus !== 'received' && (p.budgetGroup || (p.spendingPurpose === 'Discretionary' ? 'discretionary' : 'unassigned')) === group.id)
    const expenseInGroup = expenses.filter(x => x.group === group.id)
    return { ...group, planned: allocationRows.filter(x => x.groupId === group.id).reduce((s, x) => s + x.planned, 0), actual: purchasesInGroup.reduce((s, p) => s + Number(p.price || 0), 0) + expenseInGroup.reduce((s, x) => s + Number(x.amount || 0), 0) }
  })

  const updatePlan = patch => setPlan(prev => ({ ...prev, ...patch }))
  const updateIncome = (id, patch) => updatePlan({ incomes: plan.incomes.map(row => row.id === id ? { ...row, ...patch } : row) })
  const addIncome = () => updatePlan({ incomes: [...plan.incomes, { id: `income-${Date.now()}`, name: '', type: 'Other income', amount: '', frequency: 'monthly', variable: false, required: false }] })
  const removeIncome = id => updatePlan({ incomes: plan.incomes.filter(row => row.id !== id) })
  const updateAllocation = (groupId, itemId, patch) => updatePlan({ allocations: plan.allocations.map(group => group.id === groupId ? { ...group, items: group.items.map(item => item.id === itemId ? { ...item, ...patch } : item) } : group) })
  const addCustomAllocation = groupId => updatePlan({ allocations: plan.allocations.map(group => group.id === groupId ? { ...group, items: [...group.items, { id: `custom-${Date.now()}`, label: 'Custom allocation', amount: '', mode: 'fixed', custom: true }] } : group) })
  const removeAllocation = (groupId, itemId) => updatePlan({ allocations: plan.allocations.map(group => group.id === groupId ? { ...group, items: group.items.filter(item => item.id !== itemId) } : group) })

  const previousMonth = (() => { const d = new Date(`${month}-01T12:00:00`); d.setMonth(d.getMonth() - 1); return monthKey(d) })()
  const previousIncome = previousPlan?.incomes?.reduce((sum, row) => sum + monthlyAmount(row), 0) || 0
  const previousPurchaseOutflow = purchases.filter(p => (p.date || '').slice(0, 7) === previousMonth && p.refundStatus !== 'received').reduce((sum, p) => sum + Number(p.price || 0), 0)
  const previousExpenseOutflow = previousExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0)
  const previousLeftover = previousPlan ? Math.max(0, previousIncome - previousPurchaseOutflow - previousExpenseOutflow) : 0

  const savePlan = async () => {
    const primary = plan.incomes.find(x => x.required)
    if (!primary || !(Number(primary.amount) > 0)) { setNotice('Please enter your primary monthly income. Other income sources and allocations are optional.'); return }
    setSaving(true); setNotice('')
    try {
      const savedPlan = { ...plan, month, incomeTotal, plannedTotal, rolloverToSavings: Number(plan.rolloverToSavings ?? previousLeftover), updatedAt: new Date().toISOString() }
      await setDoc(doc(db, 'users', user.uid, 'monthlyPlans', month), savedPlan, { merge: true })
      setPlan(savedPlan); setAllPlans(prev => [...prev.filter(x => x.month !== month), { ...savedPlan, id: month }])
      setNotice('Your monthly financial plan has been saved.'); setShowPlan(false)
    } catch (error) { console.error('Financial plan save failed:', error); setNotice('Could not save your plan. Check Firestore rules and try again.') }
    finally { setSaving(false) }
  }

  const saveExpense = async event => {
    event.preventDefault()
    if (!expenseForm.title.trim() || !(Number(expenseForm.amount) > 0)) return
    setSaving(true)
    try {
      const payload = { ...expenseForm, title: expenseForm.title.trim(), amount: Number(expenseForm.amount), createdAt: new Date().toISOString() }
      const result = await addDoc(collection(db, 'users', user.uid, 'monthlyExpenses'), payload)
      const item = { ...payload, id: result.id }
      setExpenses(prev => [...prev, item]); setAllExpenses(prev => [...prev, item])
      setExpenseForm({ title: '', amount: '', date: `${month}-01`, group: 'essentials', purpose: 'Essential', notes: '' })
      setShowExpense(false); setNotice('Expense recorded and added to the live financial review.')
    } catch (error) { console.error('Expense save failed:', error); setNotice('Could not save this expense. Check Firestore rules and try again.') }
    finally { setSaving(false) }
  }

  const removeExpense = async id => {
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'monthlyExpenses', id))
      setExpenses(prev => prev.filter(x => x.id !== id)); setAllExpenses(prev => prev.filter(x => x.id !== id))
    } catch { setNotice('Could not delete this expense.') }
  }

  const saveObligation = async event => {
    event.preventDefault()
    if (!obligationForm.name.trim() || !(Number(obligationForm.amount) > 0) || !obligationForm.dueDate) return
    setSaving(true)
    try {
      const payload = { ...obligationForm, name: obligationForm.name.trim(), amount: Number(obligationForm.amount), expectedReturn: Number(obligationForm.expectedReturn || 0), principalOutstanding: Number(obligationForm.principalOutstanding || 0), interestRate: Number(obligationForm.interestRate || 0), coverageAmount: Number(obligationForm.coverageAmount || 0), penalty: Number(obligationForm.penalty || 0), group: groupForObligation(obligationForm.type), status: 'pending', paidAmount: 0, createdAt: new Date().toISOString() }
      const result = await addDoc(collection(db, 'users', user.uid, 'financialObligations'), payload)
      setObligations(prev => [...prev, { ...payload, id: result.id }]); setShowObligation(false)
      setObligationForm({ name: '', type: 'Bill / utility', provider: '', reference: '', amount: '', principalOutstanding: '', interestRate: '', coverageAmount: '', expectedReturn: '', dueDate: `${month}-25`, startDate: '', maturityDate: '', penalty: '', frequency: 'monthly', paymentMethod: '', notes: '' })
      setNotice('Bill / payment reminder added.')
    } catch (error) { console.error('Obligation save failed:', error); setNotice('Could not save this payment reminder. Check Firestore rules.') }
    finally { setSaving(false) }
  }

  const recordObligationPayment = async item => {
    const amount = Number(paymentDrafts[item.id] ?? (Number(item.amount) - Number(item.paidAmount || 0)))
    const remainingDue = Math.max(0, Number(item.amount || 0) - Number(item.paidAmount || 0))
    if (!(amount > 0) || amount > remainingDue) { setNotice(`Enter a payment amount greater than zero and no more than ${formatMoney(remainingDue)}.`); return }
    const paidAmount = Number(item.paidAmount || 0) + amount
    const status = paidAmount >= Number(item.amount) ? 'paid' : 'partial'
    const paidDate = new Date().toISOString().slice(0, 10)
    const expenseId = `obligation-${item.id}-${paidDate}-${Date.now()}`
    const expensePayload = { title: `${item.name} payment`, amount, date: paidDate, group: item.group || groupForObligation(item.type), purpose: item.group === 'savings' ? 'Planned' : 'Essential', notes: `Payment recorded for ${item.type}.`, source: 'financial-obligation', obligationId: item.id, createdAt: new Date().toISOString() }
    setSaving(true)
    try {
      const updated = { ...item, paidAmount, status, lastPaidDate: paidDate, updatedAt: new Date().toISOString() }
      const batch = writeBatch(db)
      batch.set(doc(db, 'users', user.uid, 'monthlyExpenses', expenseId), expensePayload)
      batch.set(doc(db, 'users', user.uid, 'financialObligations', item.id), updated, { merge: true })
      await batch.commit()
      const expense = { ...expensePayload, id: expenseId }
      setObligations(prev => prev.map(x => x.id === item.id ? updated : x))
      setAllExpenses(prev => [...prev, expense]); if (paidDate.slice(0, 7) === month) setExpenses(prev => [...prev, expense])
      setPaymentDrafts(prev => ({ ...prev, [item.id]: '' })); setNotice(`${formatMoney(amount)} payment recorded for ${item.name}.`)
    } catch (error) { console.error('Payment recording failed:', error); setNotice('Payment could not be recorded. Please try again.') }
    finally { setSaving(false) }
  }

  const deleteObligation = async id => {
    try { await deleteDoc(doc(db, 'users', user.uid, 'financialObligations', id)); setObligations(prev => prev.filter(x => x.id !== id)) }
    catch { setNotice('Could not delete this reminder.') }
  }

  const { start, end, label: periodLabel } = periodRange(month, reviewType)
  const periodPlans = allPlans.filter(p => p.month >= start && p.month <= end)
  const plansForReview = periodPlans.map(p => p.month === month ? plan : p)
  if (!periodPlans.some(p => p.month === month) && month >= start && month <= end) plansForReview.push(plan)
  const periodIncome = plansForReview.reduce((sum, p) => sum + (p.incomes || []).reduce((s, row) => s + monthlyAmount(row), 0), 0)
  const periodPlanned = plansForReview.reduce((sum, p) => sum + (p.allocations || []).flatMap(g => (g.items || []).map(i => i.amount === '' ? 0 : i.mode === 'percent' ? (p.incomes || []).reduce((s, row) => s + monthlyAmount(row), 0) * Number(i.amount) / 100 : Number(i.amount))).reduce((s, n) => s + n, 0), 0)
  const periodPurchases = purchases.filter(p => inRange(p.date, start, end))
  const periodExpenses = allExpenses.filter(x => inRange(x.date, start, end))
  const periodPurchaseOutflow = periodPurchases.filter(p => p.refundStatus !== 'received').reduce((s, p) => s + Number(p.price || 0), 0)
  const periodExpenseOutflow = periodExpenses.reduce((s, x) => s + Number(x.amount || 0), 0)
  const periodOutflow = periodPurchaseOutflow + periodExpenseOutflow
  const periodSavings = periodExpenses.filter(x => x.group === 'savings').reduce((s, x) => s + Number(x.amount || 0), 0)
  const periodDiscretionary = periodPurchases.filter(p => p.spendingPurpose === 'Discretionary' && p.refundStatus !== 'received').reduce((s, p) => s + Number(p.price || 0), 0) + periodExpenses.filter(x => x.purpose === 'Discretionary').reduce((s, x) => s + Number(x.amount || 0), 0)
  const periodBalance = periodIncome - periodOutflow
  const periodOverspend = Math.max(0, periodOutflow - periodPlanned)
  const periodTransactionCount = periodPurchases.length + periodExpenses.length
  const liveActivity = [
    ...monthPurchases.map(p => ({ id: `purchase-${p.id}`, date: p.date, title: p.name || 'Purchase', detail: `${p.category || 'Other'} · ${p.spendingPurpose || 'Purpose not classified'} · ${p.store || 'Store not specified'}`, amount: Number(p.price || 0), kind: 'Purchase', group: p.budgetGroup })),
    ...expenses.map(x => ({ id: `expense-${x.id}`, date: x.date, title: x.title, detail: `${budgetGroups.find(g => g.id === x.group)?.label || 'Expense'} · ${x.purpose || 'Payment'}`, amount: Number(x.amount || 0), kind: 'Bill / payment', group: x.group }))
  ].sort((a, b) => `${b.date || ''}`.localeCompare(`${a.date || ''}`))

  return <div className="financial-hub">
    <div className="financial-intro"><div><div className="eyebrow">PLAN · PAY · TRACK · REFLECT</div><h2>Financial Hub</h2><p>Plan monthly income, track purchases and payments, manage due dates, and review your financial progress across multiple time periods.</p></div><label className="month-picker">Reporting month<input type="month" value={month} onChange={e => setMonth(e.target.value)} /></label></div>
    {!loaded ? <div className="financial-loading">Loading your financial plan...</div> : <>
      {notice && <div className="financial-notice">{notice}</div>}
      <section className="financial-summary-grid">
        <div className="financial-metric"><span>Estimated monthly income</span><strong>{formatMoney(incomeTotal)}</strong><small>All entered income sources, normalized monthly</small></div>
        <div className="financial-metric"><span>Recorded outflow</span><strong>{formatMoney(actualTotal)}</strong><small>Purchases and manually recorded payments</small></div>
        <div className="financial-metric"><span>Discretionary purchases</span><strong>{formatMoney(unplannedTotal)}</strong><small>{unplannedPurchases.length} purchases marked discretionary</small></div>
        <div className="financial-metric"><span>Potential remaining balance</span><strong>{formatMoney(Math.max(0, totalRemaining))}</strong><small>Estimate, not a verified bank balance</small></div>
      </section>

      <section className="financial-panel">
        <div className="financial-panel-head"><div><h3>01 · Monthly financial plan</h3><p>Set the income you expect and allocate it across your monthly spending, savings and obligations.</p></div><button className="financial-outline" onClick={() => setShowPlan(v => !v)}>{showPlan ? 'Close plan editor' : 'Edit monthly plan'}</button></div>
        {!showPlan ? <div className="financial-plan-preview"><div><span>Income sources</span><strong>{plan.incomes.filter(x => Number(x.amount) > 0).length}</strong></div><div><span>Planned allocations</span><strong>{formatMoney(plannedTotal)}</strong></div><div><span>Allocation basis</span><strong>Estimated monthly income</strong></div><button className="financial-primary" onClick={() => setShowPlan(true)}>Review / edit plan</button></div> : <div className="financial-editor">
          <div className="financial-section-heading"><div><h4>Income details</h4><p>Only primary regular income is required. Add other regular or estimated variable income when applicable.</p></div><strong>{formatMoney(incomeTotal)} / month</strong></div>
          <div className="income-list">{plan.incomes.map(row => <div className="income-row" key={row.id}>
            <label>Source / description<input value={row.name} onChange={e => updateIncome(row.id, { name: e.target.value })} placeholder={row.required ? 'e.g. Primary salary or business income' : 'e.g. Rental property, freelance work'} /></label>
            <label>Income type<select value={row.type} onChange={e => updateIncome(row.id, { type: e.target.value })}>{incomeTypes.map(type => <option key={type}>{type}</option>)}</select></label>
            <label>Estimated amount ({currency})<input type="number" min="0" step="0.01" value={row.amount} onChange={e => updateIncome(row.id, { amount: e.target.value })} placeholder={row.required ? 'Required' : 'Optional'} /></label>
            <label>Received every<select value={row.frequency} onChange={e => updateIncome(row.id, { frequency: e.target.value })}><option value="weekly">Week</option><option value="monthly">Month</option><option value="quarterly">3 months</option><option value="half-yearly">6 months</option><option value="yearly">Year</option></select></label>
            <label className="income-check"><input type="checkbox" checked={row.variable} disabled={row.required} onChange={e => updateIncome(row.id, { variable: e.target.checked })}/> Variable / uncertain</label>
            {row.required ? <span className="required-tag">Primary income</span> : <button className="financial-icon-button" onClick={() => removeIncome(row.id)} title="Remove income"><Trash2 size={16}/></button>}
          </div>)}</div>
          <button className="financial-add" onClick={addIncome}><Plus size={16}/> Add another income source</button>
          <div className="financial-help">Percentage allocations are calculated against total estimated monthly income, including optional variable-income estimates. Weekly, quarterly, half-yearly and yearly income amounts are converted to monthly equivalents.</div>
          <div className="financial-section-heading allocation-heading"><div><h4>Monthly allocation</h4><p>All categories are optional. Leave an amount blank if it does not apply.</p></div><strong>{formatMoney(plannedTotal)} allocated</strong></div>
          <div className="allocation-groups">{plan.allocations.map(group => <details className="allocation-group" key={group.id} open={['essentials','housing'].includes(group.id)}><summary><span>{group.label}</span><b>{formatMoney(allocationRows.filter(x => x.groupId === group.id).reduce((s,x)=>s+x.planned,0))}</b></summary><div className="allocation-items">{group.items.map(item => <div className="allocation-item" key={item.id}><label>{item.custom ? <input className="allocation-name" value={item.label} onChange={e => updateAllocation(group.id,item.id,{label:e.target.value})}/> : item.label}</label><select aria-label={`${item.label} amount type`} value={item.mode} onChange={e => updateAllocation(group.id,item.id,{mode:e.target.value})}><option value="fixed">{currency}</option><option value="percent">%</option></select><input aria-label={`${item.label} amount`} type="number" min="0" step="0.01" value={item.amount} onChange={e => updateAllocation(group.id,item.id,{amount:e.target.value})} placeholder="Optional"/>{item.custom && <button className="financial-icon-button" onClick={() => removeAllocation(group.id,item.id)}><Trash2 size={14}/></button>}</div>)}<button className="financial-add small" onClick={() => addCustomAllocation(group.id)}><Plus size={14}/> Add custom item</button></div></details>)}</div>
          <div className="financial-total-row"><span>Total allocated</span><strong>{formatMoney(plannedTotal)}</strong><span>{incomeTotal ? `${(plannedTotal / incomeTotal * 100).toFixed(1)}% of estimated monthly income` : 'Enter income to calculate percentages'}</span></div>
          {plannedTotal > incomeTotal && incomeTotal > 0 && <div className="financial-warning">Your allocations exceed estimated income by {formatMoney(plannedTotal - incomeTotal)}. Consider reviewing the amounts.</div>}
          <label className="financial-notes">Notes / financial goals<textarea rows="2" value={plan.notes || ''} onChange={e => updatePlan({ notes: e.target.value })} placeholder="e.g. Save for a laptop, reduce discretionary shopping..." /></label>
          <button className="financial-primary" onClick={savePlan} disabled={saving}><Save size={16}/>{saving ? 'Saving...' : 'Save monthly plan'}</button>
        </div>}
      </section>

      <section className="financial-panel">
        <div className="financial-panel-head"><div><h3>02 · Bills, investments & payment reminders</h3><p>Keep recurring bills, insurance premiums, taxes, investments, loans and other due dates in one place.</p></div><button className="financial-primary" onClick={() => setShowObligation(v => !v)}><Plus size={16}/> Add payment / reminder</button></div>
        {showObligation && <form className="obligation-form" onSubmit={saveObligation}>
          <label>Name / description<input required value={obligationForm.name} onChange={e => setObligationForm({...obligationForm,name:e.target.value})} placeholder="e.g. Electricity bill, HDFC life premium, SIP" /></label>
          <label>Payment type<select value={obligationForm.type} onChange={e => setObligationForm({...obligationForm,type:e.target.value})}>{obligationTypes.map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Company / provider<input value={obligationForm.provider} onChange={e => setObligationForm({...obligationForm,provider:e.target.value})} placeholder="e.g. provider, bank, insurer" /></label>
          <label>Reference / policy nickname<input value={obligationForm.reference} onChange={e => setObligationForm({...obligationForm,reference:e.target.value})} placeholder="Optional; never enter passwords or full account numbers" /></label>
          <label>Amount due ({currency})<input required type="number" min="0.01" step="0.01" value={obligationForm.amount} onChange={e => setObligationForm({...obligationForm,amount:e.target.value})}/></label>
          <label>Loan principal / outstanding ({currency})<input type="number" min="0" step="0.01" value={obligationForm.principalOutstanding} onChange={e => setObligationForm({...obligationForm,principalOutstanding:e.target.value})} placeholder="For loans / debt"/></label>
          <label>Interest rate (%)<input type="number" min="0" step="0.01" value={obligationForm.interestRate} onChange={e => setObligationForm({...obligationForm,interestRate:e.target.value})} placeholder="Optional"/></label>
          <label>Insurance coverage ({currency})<input type="number" min="0" step="0.01" value={obligationForm.coverageAmount} onChange={e => setObligationForm({...obligationForm,coverageAmount:e.target.value})} placeholder="For insurance policies"/></label>
          <label>Due date<input required type="date" value={obligationForm.dueDate} onChange={e => setObligationForm({...obligationForm,dueDate:e.target.value})}/></label>
          <label>Late fee / penalty ({currency})<input type="number" min="0" step="0.01" value={obligationForm.penalty} onChange={e => setObligationForm({...obligationForm,penalty:e.target.value})} placeholder="Optional"/></label>
          <label>Frequency<select value={obligationForm.frequency} onChange={e => setObligationForm({...obligationForm,frequency:e.target.value})}><option value="one-time">One-time</option><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option><option value="half-yearly">Half-yearly</option><option value="yearly">Yearly</option></select></label>
          <label>Policy / loan start date<input type="date" value={obligationForm.startDate} onChange={e => setObligationForm({...obligationForm,startDate:e.target.value})}/></label>
          <label>Maturity / end date<input type="date" value={obligationForm.maturityDate} onChange={e => setObligationForm({...obligationForm,maturityDate:e.target.value})}/></label>
          <label>Expected return / maturity value ({currency})<input type="number" min="0" step="0.01" value={obligationForm.expectedReturn} onChange={e => setObligationForm({...obligationForm,expectedReturn:e.target.value})} placeholder="For investment / insurance, optional"/></label>
          <label>Payment method<input value={obligationForm.paymentMethod} onChange={e => setObligationForm({...obligationForm,paymentMethod:e.target.value})} placeholder="UPI / bank transfer / auto-debit"/></label>
          <label className="obligation-wide">Notes<textarea rows="2" value={obligationForm.notes} onChange={e => setObligationForm({...obligationForm,notes:e.target.value})} placeholder="Account reference (not passwords), policy / loan notes, reminder details..."/></label>
          <div className="obligation-form-actions"><button type="button" className="financial-outline" onClick={() => setShowObligation(false)}>Cancel</button><button className="financial-primary" disabled={saving}>Save reminder</button></div>
        </form>}
        <div className="obligation-list">{obligations.length === 0 ? <p className="financial-muted">No bills or payment reminders yet. Add electricity, rent, insurance, tax, SIP, loan or other due dates.</p> : obligations.map(item => {
          const due = item.dueDate ? new Date(`${item.dueDate}T00:00:00`) : null
          const today = new Date(); today.setHours(0, 0, 0, 0)
          const days = due ? Math.round((due - today) / 86400000) : null
          const overdue = days !== null && days < 0 && item.status !== 'paid'
          const paid = Number(item.paidAmount || 0)
          const remaining = Math.max(0, Number(item.amount || 0) - paid)
          return <div className={`obligation-row ${overdue ? 'obligation-overdue' : ''}`} key={item.id}>
            <div className="obligation-icon">{item.type === 'Investment / SIP' ? <TrendingUp size={18}/> : item.type === 'Insurance premium' ? <FileText size={18}/> : <CalendarClock size={18}/>}</div>
            <div className="obligation-main"><strong>{item.name}</strong><small>{item.type}{item.provider ? ` · ${item.provider}` : ''} · Due {item.dueDate || 'date not set'}{item.frequency && item.frequency !== 'one-time' ? ` · ${item.frequency}` : ''}</small><small>{item.status === 'paid' ? 'Paid in full' : item.status === 'partial' ? `${formatMoney(paid)} paid · ${formatMoney(remaining)} remaining` : overdue ? `Overdue by ${Math.abs(days)} day(s)` : days === 0 ? 'Due today' : days !== null && days <= 7 ? `Due in ${days} day(s)` : 'Upcoming' }{Number(item.penalty) > 0 ? ` · Late fee: ${formatMoney(item.penalty)}` : ''}{Number(item.expectedReturn) > 0 ? ` · Expected return / maturity: ${formatMoney(item.expectedReturn)}` : ''}{Number(item.principalOutstanding) > 0 ? ` · Outstanding principal: ${formatMoney(item.principalOutstanding)}` : ''}{Number(item.interestRate) > 0 ? ` · Interest: ${item.interestRate}%` : ''}{Number(item.coverageAmount) > 0 ? ` · Coverage: ${formatMoney(item.coverageAmount)}` : ''}{item.maturityDate ? ` · Maturity: ${item.maturityDate}` : ''}</small></div>
            <div className="obligation-amount"><b>{formatMoney(item.amount)}</b><small>{item.status === 'paid' ? 'Settled' : `${formatMoney(remaining)} outstanding`}</small></div>
            {item.status !== 'paid' && <div className="obligation-pay"><input aria-label={`Payment amount for ${item.name}`} type="number" min="0.01" max={remaining} step="0.01" placeholder={String(remaining)} value={paymentDrafts[item.id] ?? ''} onChange={e => setPaymentDrafts(prev => ({...prev,[item.id]:e.target.value}))}/><button className="financial-primary" disabled={saving} onClick={() => recordObligationPayment(item)}><CircleCheck size={14}/> Record payment</button></div>}
            {item.status === 'paid' && <span className="paid-tag"><CircleCheck size={14}/> Paid</span>}
            <button className="financial-icon-button" title="Delete reminder" onClick={() => deleteObligation(item.id)}><Trash2 size={15}/></button>
          </div>
        })}</div>
        <div className="financial-help"><b>Reminder behavior:</b> due dates, due-today and overdue statuses are displayed here whenever the Financial Hub is opened. This version does not send push notifications, SMS or email alerts. Recurring entries are templates/reminders; add the next cycle's due date when it is due.</div>
      </section>

      <section className="financial-panel">
        <div className="financial-panel-head"><div><h3>03 · Record bills & manual expenses</h3><p>Use this for everyday expenses that are not captured as product purchases or tracked payment reminders.</p></div><button className="financial-primary" onClick={() => setShowExpense(v => !v)}><Plus size={16}/> Add expense</button></div>
        {showExpense && <form className="expense-entry" onSubmit={saveExpense}>
          <label>Description<input required value={expenseForm.title} onChange={e => setExpenseForm({...expenseForm,title:e.target.value})} placeholder="e.g. Electricity bill"/></label>
          <label>Amount ({currency})<input required type="number" min="0.01" step="0.01" value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm,amount:e.target.value})}/></label>
          <label>Date<input required type="date" value={expenseForm.date} onChange={e => setExpenseForm({...expenseForm,date:e.target.value})}/></label>
          <label>Budget group<select value={expenseForm.group} onChange={e => setExpenseForm({...expenseForm,group:e.target.value})}>{budgetGroups.map(g=><option key={g.id} value={g.id}>{g.label}</option>)}</select></label>
          <label>Spending purpose<select value={expenseForm.purpose} onChange={e => setExpenseForm({...expenseForm,purpose:e.target.value})}><option>Essential</option><option>Planned</option><option>Discretionary</option></select></label>
          <button className="financial-primary" disabled={saving}>Save expense</button>
        </form>}
        <div className="financial-breakdown">{groupActual.map(group => <div className="financial-breakdown-row" key={group.id}><div><strong>{group.label}</strong><small>Planned {formatMoney(group.planned)}</small></div><div><b>{formatMoney(group.actual)}</b><small>{group.planned ? `${(group.actual/group.planned*100).toFixed(0)}% used` : 'No plan set'}</small></div><div className="financial-progress"><span style={{width:`${group.planned ? Math.min(100,group.actual/group.planned*100) : 0}%`}}/></div></div>)}</div>
        <div className="financial-purchase-list"><h4>Manual expenses recorded in {monthLabel(month)}</h4>{expenses.length === 0 ? <p className="financial-muted">No manual expenses recorded for this month.</p> : expenses.map(item=><div className="financial-expense-row" key={item.id}><div><strong>{item.title}</strong><small>{item.date} · {budgetGroups.find(g=>g.id===item.group)?.label || 'Other'}</small></div><b>{formatMoney(item.amount)}</b><button className="financial-icon-button" onClick={()=>removeExpense(item.id)}><Trash2 size={15}/></button></div>)}</div>
      </section>

      <section className="financial-panel live-review-panel">
        <div className="financial-panel-head"><div><h3>04 · Live financial review</h3><p>This is your running activity statement. It updates as purchases are saved and payments or expenses are recorded.</p></div><span className="live-indicator"><i/> LIVE · {monthLabel(month)}</span></div>
        <div className="review-grid"><div><span>Transactions recorded</span><strong>{liveActivity.length}</strong></div><div><span>Purchase outflow</span><strong>{formatMoney(actualPurchaseTotal)}</strong></div><div><span>Bills / manual payments</span><strong>{formatMoney(actualExpenseTotal)}</strong></div><div><span>Budget used</span><strong>{plannedTotal ? `${(actualTotal / plannedTotal * 100).toFixed(1)}%` : '—'}</strong></div><div><span>Planned savings</span><strong>{formatMoney(savingsPlanned)}</strong></div><div><span>Recorded savings</span><strong>{formatMoney(savingsActual)}</strong></div><div><span>Previous surplus assigned to savings</span><strong>{formatMoney(Number(plan.rolloverToSavings ?? previousLeftover))}</strong></div></div>
        <div className="live-ledger"><h4>Latest purchases and payments</h4>{liveActivity.length === 0 ? <p className="financial-muted">No activity yet. Add a purchase, record a bill payment or enter a manual expense to see the live review update.</p> : liveActivity.map(item=><div className="live-ledger-row" key={item.id}><div className="ledger-date">{item.date || 'Date n/a'}</div><div className="ledger-copy"><strong>{item.title}</strong><small>{item.detail}</small></div><span className="ledger-kind">{item.kind}</span><b>{formatMoney(item.amount)}</b></div>)}</div>
        <div className="financial-review-note"><TrendingUp size={20}/><p><b>Live budget position:</b> {formatMoney(actualTotal)} of {formatMoney(plannedTotal)} allocated has been recorded as outflow ({plannedTotal ? `${(actualTotal / plannedTotal * 100).toFixed(1)}%` : 'no allocations entered'}). Category progress bars above update with these records. Transactions appear according to their transaction date.</p></div>
        <div className="financial-review-note"><PiggyBank size={20}/><p><b>Previous month surplus:</b> {previousPlan ? `${formatMoney(previousLeftover)} from ${monthLabel(previousMonth)} is assigned to accumulated savings when this month's plan is saved. It is not added to this month's spending categories.` : `No saved plan was found for ${monthLabel(previousMonth)}, so there is no previous-month surplus to assign yet.`}</p></div>
      </section>

      <section className="financial-panel">
        <div className="financial-panel-head"><div><h3>05 · Financial performance reviews</h3><p>All four review periods are live summaries of recorded activity. You do not need to wait for the period to end to preview progress.</p></div></div>
        <div className="review-tabs" role="tablist" aria-label="Financial review period">{[{id:'monthly',label:'Monthly'},{id:'quarterly',label:'Quarterly'},{id:'half-yearly',label:'Half-yearly'},{id:'annual',label:'Annual'}].map(tab=><button key={tab.id} className={reviewType===tab.id?'review-tab-active':''} onClick={()=>setReviewType(tab.id)}>{tab.label}</button>)}</div>
        <div className="period-heading"><div><strong>{reviewType === 'monthly' ? 'Monthly review' : reviewType === 'quarterly' ? 'Quarterly review' : reviewType === 'half-yearly' ? 'Mid-year / half-yearly review' : 'Annual review'}</strong><small>{periodLabel} · Live preview</small></div><span>{periodTransactionCount} recorded transactions</span></div>
        <div className="review-grid period-grid"><div><span>Estimated income in period</span><strong>{formatMoney(periodIncome)}</strong></div><div><span>Planned allocations</span><strong>{formatMoney(periodPlanned)}</strong></div><div><span>Recorded outflow</span><strong>{formatMoney(periodOutflow)}</strong></div><div><span>Estimated balance</span><strong>{formatMoney(periodBalance)}</strong></div><div><span>Actual savings contributions</span><strong>{formatMoney(periodSavings)}</strong></div><div><span>Discretionary spending</span><strong>{formatMoney(periodDiscretionary)}</strong></div><div><span>Over plan (aggregate)</span><strong>{formatMoney(periodOverspend)}</strong></div><div><span>Purchase count</span><strong>{periodPurchases.length}</strong></div></div>
        <div className="financial-review-note"><PiggyBank size={20}/><p><b>How to read this review:</b> income and planned allocations are summed from monthly plans saved within the selected period. Outflow includes purchases and recorded expenses. A positive estimated balance is not a bank balance; it is only as complete as the records entered. Savings contributions are counted when a savings-group expense/payment is recorded.</p></div>
        <div className="financial-review-note"><RefreshCw size={20}/><p><b>Period close and carry-forward:</b> monthly plans remain separate. Positive leftover is assigned to accumulated savings when the next month's plan is saved; it is not carried into next month's category budgets. Quarterly, half-yearly and annual reviews aggregate the monthly records without replacing them.</p></div>
        <div className="financial-review-note"><ReceiptText size={20}/><p><b>Refund handling:</b> a purchase marked returned is not treated as refunded automatically. Spending is reduced only when a refund is explicitly recorded as received. The app does not connect to bank accounts or verify actual balances.</p></div>
      </section>
    </>}
  </div>
}
