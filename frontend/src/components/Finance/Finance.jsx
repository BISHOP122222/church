import { useState, useEffect, useRef } from 'react'

// Helper to convert DD/MM/YYYY or MM/DD/YYYY to YYYY-MM-DD
function toISODate(dateStr) {
  if (!dateStr) return '';
  // If already in YYYY-MM-DD, return as is
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  // If in DD/MM/YYYY or MM/DD/YYYY
  const parts = dateStr.split(/[\/\-]/);
  if (parts.length === 3) {
    // If first part is 4 digits, it's already YYYY-MM-DD
    if (parts[0].length === 4) return dateStr;
    // Otherwise, assume DD/MM/YYYY
    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
  }
  return dateStr;
}

function toNullIfEmpty(value) {
  return value === '' ? null : value;
}

export default function Finance() {
  const [activeTab, setActiveTab] = useState('monetary')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Data states
  const [monetaryDonations, setMonetaryDonations] = useState([])
  const [inKindDonations, setInKindDonations] = useState([])
  const [tithesOfferings, setTithesOfferings] = useState([])
  const [budget, setBudget] = useState([])
  const [recurringDonations, setRecurringDonations] = useState([])
  const [categories, setCategories] = useState([])
  const [purposes, setPurposes] = useState([])
  const [members, setMembers] = useState([])
  const [stats, setStats] = useState({})
  const [budgetError, setBudgetError] = useState("");

  // Modal states
  const [showAddMonetary, setShowAddMonetary] = useState(false)
  const [showAddInKind, setShowAddInKind] = useState(false)
  const [showAddTithes, setShowAddTithes] = useState(false)
  const [showAddBudget, setShowAddBudget] = useState(false)
  const [showAddRecurring, setShowAddRecurring] = useState(false)
  const [showBudgetHistory, setShowBudgetHistory] = useState(false);
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [showEditBudget, setShowEditBudget] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState(null);
  const [budgetTransactions, setBudgetTransactions] = useState([]);
  const [transactionError, setTransactionError] = useState("");
  const [editBudgetError, setEditBudgetError] = useState("");
  const [newTransaction, setNewTransaction] = useState({ amount: '', description: '' });
  const [editBudget, setEditBudget] = useState({ category: '', budgeted: '', spent: '' });

  // Form states
  const [newMonetary, setNewMonetary] = useState({
    donor_name: '',
    description: '',
    amount: '',
    type: '',
    method: '',
    status: 'Completed',
    donation_date: new Date().toISOString().split('T')[0],
    is_anonymous: false,
    notes: ''
  })

  const [newInKind, setNewInKind] = useState({
    donor_name: '',
    donor_phone: '',
    donor_email: '',
    item_name: '',
    item_description: '',
    quantity: 1,
    unit: '',
    estimated_value: '',
    condition_status: 'New',
    category: '',
    purpose: '',
    received_date: new Date().toISOString().split('T')[0],
    is_anonymous: false,
    notes: ''
  })

  const [newTithes, setNewTithes] = useState({
    member_id: '',
    service_date: new Date().toISOString().split('T')[0],
    tithe_amount: '',
    offering_amount: '',
    special_offering_amount: '',
    special_offering_purpose: '',
    payment_method: 'Cash',
    is_anonymous: false,
    notes: ''
  })

  const [newBudget, setNewBudget] = useState({
    category: '',
    budgeted: '',
    spent: ''
  })

  const [newRecurring, setNewRecurring] = useState({
    donor: '',
    amount: '',
    frequency: 'Monthly',
    type: '',
    nextDate: '',
    status: 'Active'
  })

  const [memberQuery, setMemberQuery] = useState('')
  const [memberSuggestions, setMemberSuggestions] = useState([])
  const memberInputRef = useRef(null)

  useEffect(() => {
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    setLoading(true)
    try {
      const [
        monetaryRes, inKindRes, tithesRes, budgetRes, recurringRes, 
        categoriesRes, purposesRes, membersRes, statsRes
      ] = await Promise.all([
        fetch('/api/finance', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }),
        fetch('/api/finance/in-kind', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }),
        fetch('/api/finance/tithes-offerings', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }),
        fetch('/api/finance/budget', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }),
        fetch('/api/finance/recurring', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }),
        fetch('/api/finance/categories', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }),
        fetch('/api/finance/purposes', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }),
        fetch('/api/members', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }),
        fetch('/api/finance/stats', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } })
      ])

      if (monetaryRes.ok) setMonetaryDonations(await monetaryRes.json())
      if (inKindRes.ok) setInKindDonations(await inKindRes.json())
      if (tithesRes.ok) setTithesOfferings(await tithesRes.json())
      if (budgetRes.ok) setBudget(await budgetRes.json())
      if (recurringRes.ok) setRecurringDonations(await recurringRes.json())
      if (categoriesRes.ok) setCategories(await categoriesRes.json())
      if (purposesRes.ok) setPurposes(await purposesRes.json())
      if (membersRes.ok) setMembers(await membersRes.json())
      if (statsRes.ok) setStats(await statsRes.json())

      setError(null)
    } catch (err) {
      setError('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  // Autocomplete logic for member selection
  useEffect(() => {
    if (!memberQuery) {
      setMemberSuggestions([])
      return
    }
    const q = memberQuery.toLowerCase()
    setMemberSuggestions(members.filter(m => m.name.toLowerCase().includes(q)))
  }, [memberQuery, members])

  const handleAddMonetary = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/finance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(newMonetary)
      })
      if (!res.ok) throw new Error('Failed to add donation')
      setShowAddMonetary(false)
      setNewMonetary({ donor_name: '', description: '', amount: '', type: '', method: '', status: 'Completed', donation_date: new Date().toISOString().split('T')[0], is_anonymous: false, notes: '' })
      fetchAllData()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleAddInKind = async (e) => {
    e.preventDefault()
    try {
      const fixedDate = toISODate(newInKind.received_date)
      const res = await fetch('/api/finance/in-kind', {
        method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
        body: JSON.stringify({ ...newInKind, received_date: fixedDate })
      })
      if (!res.ok) throw new Error('Failed to add in-kind donation')
      setShowAddInKind(false)
      setNewInKind({ donor_name: '', donor_phone: '', donor_email: '', item_name: '', item_description: '', quantity: 1, unit: '', estimated_value: '', condition_status: 'New', category: '', purpose: '', received_date: new Date().toISOString().split('T')[0], is_anonymous: false, notes: '' })
      fetchAllData()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleAddTithes = async (e) => {
    e.preventDefault()
    try {
      const fixedDate = toISODate(newTithes.service_date)
      const payload = {
        ...newTithes,
        service_date: fixedDate,
        tithe_amount: toNullIfEmpty(newTithes.tithe_amount),
        offering_amount: toNullIfEmpty(newTithes.offering_amount),
        special_offering_amount: toNullIfEmpty(newTithes.special_offering_amount),
        special_offering_purpose: toNullIfEmpty(newTithes.special_offering_purpose),
        notes: toNullIfEmpty(newTithes.notes)
      }
      const res = await fetch('/api/finance/tithes-offerings', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
        body: JSON.stringify(payload)
      })
      if (!res.ok) throw new Error('Failed to add tithes and offerings')
      setShowAddTithes(false)
      setNewTithes({ member_id: '', service_date: new Date().toISOString().split('T')[0], tithe_amount: '', offering_amount: '', special_offering_amount: '', special_offering_purpose: '', payment_method: 'Cash', is_anonymous: false, notes: '' })
      fetchAllData()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleAddBudget = async (e) => {
    e.preventDefault();
    setBudgetError("");
    // Validation: prevent duplicate category
    if (budget.some(item => item.category.toLowerCase() === newBudget.category.trim().toLowerCase())) {
      setBudgetError("This budget category already exists.");
      return;
    }
    // Validation: ensure numbers
    const budgeted = Number(newBudget.budgeted);
    const spent = Number(newBudget.spent);
    if (isNaN(budgeted) || isNaN(spent) || budgeted < 0 || spent < 0) {
      setBudgetError("Budgeted and spent must be valid non-negative numbers.");
      return;
    }
    if (spent > budgeted) {
      setBudgetError("Spent cannot exceed budgeted amount.");
      return;
    }
    try {
      const res = await fetch('/api/finance/budget', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...newBudget,
          category: newBudget.category.trim(),
          budgeted,
          spent
        })
      });
      if (!res.ok) throw new Error('Failed to add budget');
      setShowAddBudget(false);
      setNewBudget({ category: '', budgeted: '', spent: '' });
      setBudgetError("");
      fetchAllData();
    } catch (err) {
      setBudgetError(err.message);
    }
  };

  const handleAddRecurring = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/finance/recurring', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(newRecurring)
      })
      if (!res.ok) throw new Error('Failed to add recurring donation')
      setShowAddRecurring(false)
      setNewRecurring({ donor: '', amount: '', frequency: 'Monthly', type: '', nextDate: '', status: 'Active' })
      fetchAllData()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (type, id) => {
    if (!confirm('Are you sure you want to delete this record?')) return
    try {
      const res = await fetch(`/api/finance/${type}/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
      if (!res.ok) throw new Error('Failed to delete')
      fetchAllData()
    } catch (err) {
      setError(err.message)
    }
  }

  const fetchBudgetTransactions = async (budget_id) => {
    try {
      const res = await fetch(`/api/finance/budget/transactions/${budget_id}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch history');
      setBudgetTransactions(await res.json());
    } catch (err) {
      setBudgetTransactions([]);
    }
  };

  const handleShowHistory = (item) => {
    setSelectedBudget(item);
    setShowBudgetHistory(true);
    fetchBudgetTransactions(item.id);
  };

  const handleShowAddTransaction = (item) => {
    setSelectedBudget(item);
    setShowAddTransaction(true);
    setNewTransaction({ amount: '', description: '' });
    setTransactionError("");
  };

  const handleShowEditBudget = (item) => {
    setSelectedBudget(item);
    setEditBudget({ category: item.category, budgeted: item.budgeted, spent: item.spent });
    setEditBudgetError("");
    setShowEditBudget(true);
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    setTransactionError("");
    const amount = Number(newTransaction.amount);
    if (isNaN(amount) || amount <= 0) {
      setTransactionError("Amount must be a positive number.");
      return;
    }
    try {
      const res = await fetch('/api/finance/budget/transaction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ budget_id: selectedBudget.id, amount, description: newTransaction.description })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to add transaction');
      }
      setShowAddTransaction(false);
      fetchAllData();
    } catch (err) {
      setTransactionError(err.message);
    }
  };

  const handleEditBudget = async (e) => {
    e.preventDefault();
    setEditBudgetError("");
    const budgeted = Number(editBudget.budgeted);
    const spent = Number(editBudget.spent);
    if (isNaN(budgeted) || isNaN(spent) || budgeted < 0 || spent < 0) {
      setEditBudgetError("Budgeted and spent must be valid non-negative numbers.");
      return;
    }
    if (spent > budgeted) {
      setEditBudgetError("Spent cannot exceed budgeted amount.");
      return;
    }
    try {
      const res = await fetch(`/api/finance/budget/${selectedBudget.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ ...editBudget, budgeted, spent })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to update budget');
      }
      setShowEditBudget(false);
      fetchAllData();
    } catch (err) {
      setEditBudgetError(err.message);
    }
  };

  if (loading) return <div className="p-6"><div className="text-center">Loading...</div></div>

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Finance Management</h1>
        <p className="text-gray-600">Manage all financial records including donations, tithes, offerings, and budget.</p>
      </div>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900">Monetary Donations</h3>
          <p className="text-2xl font-bold text-green-600">UGX {Number(stats.total_monetary || 0).toLocaleString()}</p>
          <p className="text-sm text-gray-600">{stats.monetary_count || 0} donations</p>
            </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900">In-Kind Donations</h3>
          <p className="text-2xl font-bold text-blue-600">UGX {Number(stats.total_inkind_value || 0).toLocaleString()}</p>
          <p className="text-sm text-gray-600">{stats.inkind_count || 0} items</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900">Tithes & Offerings</h3>
          <p className="text-2xl font-bold text-purple-600">UGX {Number(stats.total_tithes_offerings || 0).toLocaleString()}</p>
          <p className="text-sm text-gray-600">{stats.tithes_count || 0} records</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900">Total Value</h3>
          <p className="text-2xl font-bold text-indigo-600">
            UGX {(
              (Number(stats.total_monetary) || 0) +
              (Number(stats.total_inkind_value) || 0) +
              (Number(stats.total_tithes_offerings) || 0)
            ).toLocaleString()}
          </p>
          <p className="text-sm text-gray-600">All donations</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
              { id: 'monetary', name: 'Monetary Donations' },
              { id: 'in-kind', name: 'In-Kind Donations' },
              { id: 'tithes', name: 'Tithes & Offerings' },
              { id: 'budget', name: 'Budget' },
              { id: 'recurring', name: 'Recurring Donations' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </nav>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'monetary' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Monetary Donations</h2>
            <button onClick={() => setShowAddMonetary(true)} className="btn-primary">Add Donation</button>
          </div>
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Donor</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                {monetaryDonations.map((donation) => (
                      <tr key={donation.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {donation.is_anonymous ? 'Anonymous' : donation.donor_name}
                      </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-green-600">UGX {Number(donation.amount).toLocaleString()}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{donation.type}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{donation.donation_date ? new Date(donation.donation_date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            donation.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {donation.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button onClick={() => handleDelete('', donation.id)} className="text-red-600 hover:text-red-900">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
          </div>
        </div>
      )}

      {activeTab === 'in-kind' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">In-Kind Donations</h2>
            <button onClick={() => setShowAddInKind(true)} className="btn-primary">Add In-Kind Donation</button>
          </div>
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Donor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {inKindDonations.map((donation) => (
                  <tr key={donation.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {donation.is_anonymous ? 'Anonymous' : donation.donor_name}
                </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{donation.item_name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{donation.quantity} {donation.unit}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-blue-600">UGX {Number(donation.estimated_value).toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{donation.category}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{donation.received_date ? new Date(donation.received_date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button onClick={() => handleDelete('in-kind', donation.id)} className="text-red-600 hover:text-red-900">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
              </div>
            </div>
          )}

      {activeTab === 'tithes' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Tithes & Offerings</h2>
            <button onClick={() => setShowAddTithes(true)} className="btn-primary">Add Tithes & Offerings</button>
                </div>
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Member</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tithe</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Offering</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Special</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {tithesOfferings.map((record) => (
                  <tr key={record.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {record.is_anonymous ? 'Anonymous' : record.member_name}
              </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{record.service_date ? new Date(record.service_date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">UGX {Number(record.tithe_amount).toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">UGX {Number(record.offering_amount).toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">UGX {Number(record.special_offering_amount).toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-purple-600">
                        UGX {(
                          (Number(record.tithe_amount) || 0) +
                          (Number(record.offering_amount) || 0) +
                          (Number(record.special_offering_amount) || 0)
                        ).toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button onClick={() => handleDelete('tithes-offerings', record.id)} className="text-red-600 hover:text-red-900">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
        </div>
      )}

      {activeTab === 'budget' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Budget Management</h2>
            <button onClick={() => setShowAddBudget(true)} className="btn-primary">Add Budget Category</button>
          </div>
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Budgeted</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Spent</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Remaining</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                {budget.map((item) => (
                  <tr key={item.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{item.category}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">UGX {Number(item.budgeted).toLocaleString()}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">UGX {Number(item.spent).toLocaleString()}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`text-sm font-bold ${Number(item.remaining) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        UGX {Number(item.remaining).toLocaleString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
              <button onClick={() => handleShowHistory(item)} className="text-blue-600 hover:text-blue-900">History</button>
              <button onClick={() => handleShowAddTransaction(item)} className="text-green-600 hover:text-green-900">Add Spend</button>
              <button onClick={() => handleShowEditBudget(item)} className="text-yellow-600 hover:text-yellow-900">Edit</button>
              <button onClick={() => handleDelete('budget', item.id)} className="text-red-600 hover:text-red-900">Delete</button>
            </td>
          </tr>
        ))}
        </tbody>
      </table>
    </div>
  </div>
)}

{/* Budget History Modal */}
{showBudgetHistory && selectedBudget && (
  <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
    <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-lg">
      <h3 className="text-lg font-bold mb-4">History for {selectedBudget.category}</h3>
      <div className="max-h-64 overflow-y-auto mb-4">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {budgetTransactions.length === 0 && (
              <tr><td colSpan={3} className="text-center py-4 text-gray-500">No transactions found.</td></tr>
            )}
            {budgetTransactions.map(tx => (
              <tr key={tx.id}>
                <td className="px-4 py-2">UGX {Number(tx.amount).toLocaleString()}</td>
                <td className="px-4 py-2">{tx.description}</td>
                <td className="px-4 py-2">{tx.created_at ? new Date(tx.created_at).toLocaleString() : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end space-x-2 mt-2">
        <button className="btn-secondary" onClick={() => setShowBudgetHistory(false)}>Close</button>
      </div>
    </div>
  </div>
)}

{/* Add Transaction Modal */}
{showAddTransaction && selectedBudget && (
  <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
    <form className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md" onSubmit={handleAddTransaction}>
      <h3 className="text-lg font-bold mb-4">Add Spend to {selectedBudget.category}</h3>
      <div className="space-y-4">
        <input type="number" placeholder="Amount (UGX)" className="input-field" value={newTransaction.amount} onChange={e => setNewTransaction({ ...newTransaction, amount: e.target.value })} required />
        <input type="text" placeholder="Description" className="input-field" value={newTransaction.description} onChange={e => setNewTransaction({ ...newTransaction, description: e.target.value })} required />
        {transactionError && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">{transactionError}</div>}
      </div>
      <div className="flex justify-end space-x-2 mt-4">
        <button type="button" className="btn-secondary" onClick={() => setShowAddTransaction(false)}>Cancel</button>
        <button type="submit" className="btn-primary">Add Spend</button>
      </div>
    </form>
  </div>
)}

{/* Edit Budget Modal */}
{showEditBudget && selectedBudget && (
  <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
    <form className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md" onSubmit={handleEditBudget}>
      <h3 className="text-lg font-bold mb-4">Edit {selectedBudget.category}</h3>
      <div className="space-y-4">
        <input type="text" placeholder="Category" className="input-field" value={editBudget.category} onChange={e => setEditBudget({ ...editBudget, category: e.target.value })} required />
        <input type="number" placeholder="Budgeted (UGX)" className="input-field" value={editBudget.budgeted} onChange={e => setEditBudget({ ...editBudget, budgeted: e.target.value })} required />
        <input type="number" placeholder="Spent (UGX)" className="input-field" value={editBudget.spent} onChange={e => setEditBudget({ ...editBudget, spent: e.target.value })} required />
        {editBudgetError && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">{editBudgetError}</div>}
      </div>
      <div className="flex justify-end space-x-2 mt-4">
        <button type="button" className="btn-secondary" onClick={() => setShowEditBudget(false)}>Cancel</button>
        <button type="submit" className="btn-primary">Save Changes</button>
      </div>
    </form>
  </div>
)}

      {activeTab === 'recurring' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Recurring Donations</h2>
            <button onClick={() => setShowAddRecurring(true)} className="btn-primary">Add Recurring Donation</button>
          </div>
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Donor</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Frequency</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Next Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                {recurringDonations.map((donation) => (
                    <tr key={donation.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{donation.donor}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-green-600">UGX {Number(donation.amount).toLocaleString()}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{donation.frequency}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{donation.type}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{donation.next_date ? new Date(donation.next_date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        donation.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                          {donation.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button onClick={() => handleDelete('recurring', donation.id)} className="text-red-600 hover:text-red-900">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
      )}

      {/* Modals */}
      {showAddMonetary && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
          <form className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md" onSubmit={handleAddMonetary}>
            <h3 className="text-lg font-bold mb-4">Add Monetary Donation</h3>
            <div className="space-y-4">
              <input type="text" placeholder="Donor Name" className="input-field" value={newMonetary.donor_name} onChange={e => setNewMonetary({ ...newMonetary, donor_name: e.target.value })} required />
              <input type="text" placeholder="Description" className="input-field" value={newMonetary.description} onChange={e => setNewMonetary({ ...newMonetary, description: e.target.value })} required />
              <input type="number" placeholder="Amount (UGX)" className="input-field" value={newMonetary.amount} onChange={e => setNewMonetary({ ...newMonetary, amount: e.target.value })} required />
              <input type="text" placeholder="Type" className="input-field" value={newMonetary.type} onChange={e => setNewMonetary({ ...newMonetary, type: e.target.value })} required />
              <input type="text" placeholder="Method" className="input-field" value={newMonetary.method} onChange={e => setNewMonetary({ ...newMonetary, method: e.target.value })} required />
              <input type="date" className="input-field" value={newMonetary.donation_date} onChange={e => setNewMonetary({ ...newMonetary, donation_date: e.target.value })} required />
              <textarea placeholder="Notes" className="input-field" value={newMonetary.notes} onChange={e => setNewMonetary({ ...newMonetary, notes: e.target.value })} />
              <label className="flex items-center space-x-3 cursor-pointer">
                <input type="checkbox" className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" checked={newMonetary.is_anonymous} onChange={e => setNewMonetary({ ...newMonetary, is_anonymous: e.target.checked })} />
                <span className="text-sm text-gray-900">Anonymous donation</span>
              </label>
            </div>
            <div className="flex justify-end space-x-2 mt-4">
              <button type="button" className="btn-secondary" onClick={() => setShowAddMonetary(false)}>Cancel</button>
              <button type="submit" className="btn-primary">Add Donation</button>
            </div>
          </form>
        </div>
      )}

      {showAddInKind && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
          <form className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md" onSubmit={handleAddInKind}>
            <h3 className="text-lg font-bold mb-4">Add In-Kind Donation</h3>
            <div className="space-y-4">
              <input type="text" placeholder="Donor Name" className="input-field" value={newInKind.donor_name} onChange={e => setNewInKind({ ...newInKind, donor_name: e.target.value })} required />
              <input type="text" placeholder="Donor Phone" className="input-field" value={newInKind.donor_phone} onChange={e => setNewInKind({ ...newInKind, donor_phone: e.target.value })} />
              <input type="email" placeholder="Donor Email" className="input-field" value={newInKind.donor_email} onChange={e => setNewInKind({ ...newInKind, donor_email: e.target.value })} />
              <input type="text" placeholder="Item Name" className="input-field" value={newInKind.item_name} onChange={e => setNewInKind({ ...newInKind, item_name: e.target.value })} required />
              <textarea placeholder="Item Description" className="input-field" value={newInKind.item_description} onChange={e => setNewInKind({ ...newInKind, item_description: e.target.value })} />
              <div className="grid grid-cols-2 gap-2">
                <input type="number" placeholder="Quantity" className="input-field" value={newInKind.quantity} onChange={e => setNewInKind({ ...newInKind, quantity: e.target.value })} required />
                <input type="text" placeholder="Unit" className="input-field" value={newInKind.unit} onChange={e => setNewInKind({ ...newInKind, unit: e.target.value })} />
              </div>
              <input type="number" placeholder="Estimated Value (UGX)" className="input-field" value={newInKind.estimated_value} onChange={e => setNewInKind({ ...newInKind, estimated_value: e.target.value })} />
              <select className="input-field" value={newInKind.category} onChange={e => setNewInKind({ ...newInKind, category: e.target.value })} required>
                <option value="">Select Category</option>
                {categories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
                </select>
              <select className="input-field" value={newInKind.purpose} onChange={e => setNewInKind({ ...newInKind, purpose: e.target.value })} required>
                <option value="">Select Purpose</option>
                {purposes.map(purpose => <option key={purpose.id} value={purpose.name}>{purpose.name}</option>)}
                </select>
              <input type="date" className="input-field" value={newInKind.received_date} onChange={e => setNewInKind({ ...newInKind, received_date: e.target.value })} required />
              <textarea placeholder="Notes" className="input-field" value={newInKind.notes} onChange={e => setNewInKind({ ...newInKind, notes: e.target.value })} />
              <label className="flex items-center space-x-3 cursor-pointer">
                <input type="checkbox" className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" checked={newInKind.is_anonymous} onChange={e => setNewInKind({ ...newInKind, is_anonymous: e.target.checked })} />
                <span className="text-sm text-gray-900">Anonymous donation</span>
              </label>
            </div>
                <div className="flex justify-end space-x-2 mt-4">
              <button type="button" className="btn-secondary" onClick={() => setShowAddInKind(false)}>Cancel</button>
              <button type="submit" className="btn-primary">Add Donation</button>
                </div>
              </form>
            </div>
          )}

      {showAddTithes && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
          <form className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md" onSubmit={handleAddTithes}>
            <h3 className="text-lg font-bold mb-4">Add Tithes & Offerings</h3>
            <div className="space-y-4">
              {/* Member Autocomplete */}
              <div className="relative">
                <input
                  ref={memberInputRef}
                  type="text"
                  className="input-field"
                  placeholder="Type member name"
                  value={memberQuery}
                  onChange={e => {
                    setMemberQuery(e.target.value)
                    setNewTithes({ ...newTithes, member_id: '' })
                  }}
                  autoComplete="off"
                  required
                />
                {memberSuggestions.length > 0 && (
                  <ul className="absolute z-10 bg-white border border-gray-200 w-full mt-1 rounded shadow max-h-40 overflow-y-auto">
                    {memberSuggestions.map(member => (
                      <li
                        key={member.id}
                        className="px-4 py-2 hover:bg-primary-100 cursor-pointer"
                        onClick={() => {
                          setMemberQuery(member.name)
                          setNewTithes({ ...newTithes, member_id: member.id })
                          setMemberSuggestions([])
                          memberInputRef.current.blur()
                        }}
                      >
                        {member.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <input type="date" className="input-field" value={newTithes.service_date} onChange={e => setNewTithes({ ...newTithes, service_date: e.target.value })} required />
              <input type="number" placeholder="Tithe Amount (UGX)" className="input-field" value={newTithes.tithe_amount} onChange={e => setNewTithes({ ...newTithes, tithe_amount: e.target.value })} />
              <input type="number" placeholder="Offering Amount (UGX)" className="input-field" value={newTithes.offering_amount} onChange={e => setNewTithes({ ...newTithes, offering_amount: e.target.value })} />
              <input type="number" placeholder="Special Offering Amount (UGX)" className="input-field" value={newTithes.special_offering_amount} onChange={e => setNewTithes({ ...newTithes, special_offering_amount: e.target.value })} />
              <input type="text" placeholder="Special Offering Purpose" className="input-field" value={newTithes.special_offering_purpose} onChange={e => setNewTithes({ ...newTithes, special_offering_purpose: e.target.value })} />
              <input type="text" placeholder="Payment Method" className="input-field" value={newTithes.payment_method} onChange={e => setNewTithes({ ...newTithes, payment_method: e.target.value })} />
              <textarea placeholder="Notes" className="input-field" value={newTithes.notes} onChange={e => setNewTithes({ ...newTithes, notes: e.target.value })} />
              <label className="flex items-center space-x-3 cursor-pointer">
                <input type="checkbox" className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" checked={newTithes.is_anonymous} onChange={e => setNewTithes({ ...newTithes, is_anonymous: e.target.checked })} />
                <span className="text-sm text-gray-900">Anonymous</span>
              </label>
            </div>
            <div className="flex justify-end space-x-2 mt-4">
              <button type="button" className="btn-secondary" onClick={() => setShowAddTithes(false)}>Cancel</button>
              <button type="submit" className="btn-primary">Add Record</button>
            </div>
          </form>
        </div>
      )}

      {showAddBudget && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
          <form className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md" onSubmit={handleAddBudget}>
            <h3 className="text-lg font-bold mb-4">Add Budget Category</h3>
            <div className="space-y-4">
              <input type="text" placeholder="Category" className="input-field" value={newBudget.category} onChange={e => { setNewBudget({ ...newBudget, category: e.target.value }); setBudgetError(""); }} required />
              <input type="number" placeholder="Budgeted (UGX)" className="input-field" value={newBudget.budgeted} onChange={e => { setNewBudget({ ...newBudget, budgeted: e.target.value }); setBudgetError(""); }} required />
              <input type="number" placeholder="Spent (UGX)" className="input-field" value={newBudget.spent} onChange={e => { setNewBudget({ ...newBudget, spent: e.target.value }); setBudgetError(""); }} required />
              {budgetError && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">{budgetError}</div>}
            </div>
            <div className="flex justify-end space-x-2 mt-4">
              <button type="button" className="btn-secondary" onClick={() => { setShowAddBudget(false); setBudgetError(""); }}>Cancel</button>
              <button type="submit" className="btn-primary">Add Category</button>
            </div>
          </form>
        </div>
      )}

      {showAddRecurring && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
          <form className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md" onSubmit={handleAddRecurring}>
            <h3 className="text-lg font-bold mb-4">Add Recurring Donation</h3>
            <div className="space-y-4">
              <input type="text" placeholder="Donor Name" className="input-field" value={newRecurring.donor} onChange={e => setNewRecurring({ ...newRecurring, donor: e.target.value })} required />
              <input type="number" placeholder="Amount (UGX)" className="input-field" value={newRecurring.amount} onChange={e => setNewRecurring({ ...newRecurring, amount: e.target.value })} required />
              <select className="input-field" value={newRecurring.frequency} onChange={e => setNewRecurring({ ...newRecurring, frequency: e.target.value })} required>
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Yearly">Yearly</option>
              </select>
              <input type="text" placeholder="Type" className="input-field" value={newRecurring.type} onChange={e => setNewRecurring({ ...newRecurring, type: e.target.value })} required />
              <input type="date" className="input-field" value={newRecurring.nextDate} onChange={e => setNewRecurring({ ...newRecurring, nextDate: e.target.value })} required />
            </div>
            <div className="flex justify-end space-x-2 mt-4">
              <button type="button" className="btn-secondary" onClick={() => setShowAddRecurring(false)}>Cancel</button>
              <button type="submit" className="btn-primary">Add Recurring</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
} 