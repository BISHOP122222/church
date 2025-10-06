import { useState, useEffect } from 'react'

export default function OnlineGiving() {
  const [activeTab, setActiveTab] = useState('give')
  const [selectedFund, setSelectedFund] = useState('general')
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [isRecurring, setIsRecurring] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [categories, setCategories] = useState([])
  const [purposes, setPurposes] = useState([])

  // Form state
  const [donationForm, setDonationForm] = useState({
    donor_name: '',
    donor_email: '',
    amount: '',
    fund: 'General Fund',
    payment_method: 'Credit Card',
    is_anonymous: false,
    is_recurring: false,
    frequency: 'Monthly',
    notes: ''
  })

  useEffect(() => {
    fetchCategoriesAndPurposes()
  }, [])

  const fetchCategoriesAndPurposes = async () => {
    try {
      const [categoriesRes, purposesRes] = await Promise.all([
        fetch('/api/finance/categories', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }),
        fetch('/api/finance/purposes', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } })
      ])
      
      if (categoriesRes.ok) setCategories(await categoriesRes.json())
      if (purposesRes.ok) setPurposes(await purposesRes.json())
    } catch (err) {
      console.error('Error fetching categories and purposes:', err)
    }
  }

  const handleDonationSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const donationData = {
        donor_name: donationForm.is_anonymous ? 'Anonymous' : donationForm.donor_name,
        description: `Online donation for ${donationForm.fund}`,
        amount: donationForm.amount,
        type: donationForm.fund,
        method: donationForm.payment_method,
        status: 'Completed',
        donation_date: new Date().toISOString().split('T')[0],
        donation_type: 'monetary',
        is_anonymous: donationForm.is_anonymous,
        notes: donationForm.notes
      }

      const res = await fetch('/api/finance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(donationData)
      })

      if (!res.ok) throw new Error('Failed to process donation')

      setSuccess('Thank you for your donation! Your contribution has been recorded.')
      setDonationForm({
        donor_name: '',
        donor_email: '',
        amount: '',
        fund: 'General Fund',
        payment_method: 'Credit Card',
        is_anonymous: false,
        is_recurring: false,
        frequency: 'Monthly',
        notes: ''
      })
    } catch (err) {
      setError('Failed to process donation. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const funds = [
    { id: 'general', name: 'General Fund', description: 'General church operations and ministry' },
    { id: 'missions', name: 'Missions', description: 'Support for local and international missions' },
    { id: 'building', name: 'Building Fund', description: 'Facility maintenance and improvements' },
    { id: 'youth', name: 'Youth Ministry', description: 'Youth programs and activities' },
    { id: 'outreach', name: 'Outreach', description: 'Community outreach and service programs' },
    { id: 'orphan', name: 'Orphan Support', description: 'Support for orphanage and orphan care' },
    { id: 'elderly', name: 'Elderly Care', description: 'Support for elderly members' },
    { id: 'education', name: 'Education', description: 'Educational programs and scholarships' },
    { id: 'medical', name: 'Medical Care', description: 'Medical assistance and healthcare' }
  ]

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Online Giving</h1>
        <p className="text-gray-600">Support the church through secure online donations and recurring giving.</p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {success}
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('give')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'give'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Give Now
            </button>
            <button
              onClick={() => setActiveTab('recurring')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'recurring'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Recurring Giving
            </button>
            <button
              onClick={() => setActiveTab('inkind')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'inkind'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              In-Kind Donations
            </button>
        </nav>
        </div>
      </div>

      {/* Give Now Tab */}
      {activeTab === 'give' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
            <h2 className="text-xl font-semibold mb-4">Make a Donation</h2>
            <form onSubmit={handleDonationSubmit} className="space-y-6">
              {/* Amount Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Donation Amount (UGX)</label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {[5000, 10000, 25000, 50000, 100000, 250000].map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => setDonationForm({ ...donationForm, amount: amount.toString() })}
                      className={`p-3 text-center rounded-lg border ${
                        donationForm.amount === amount.toString()
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      UGX {amount.toLocaleString()}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  placeholder="Or enter custom amount"
                  className="input-field"
                  value={donationForm.amount}
                  onChange={(e) => setDonationForm({ ...donationForm, amount: e.target.value })}
                  required
                />
              </div>

              {/* Fund Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Fund</label>
                <select
                  className="input-field"
                  value={donationForm.fund}
                  onChange={(e) => setDonationForm({ ...donationForm, fund: e.target.value })}
                  required
                >
                  {funds.map((fund) => (
                    <option key={fund.id} value={fund.name}>
                      {fund.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                <select
                  className="input-field"
                  value={donationForm.payment_method}
                  onChange={(e) => setDonationForm({ ...donationForm, payment_method: e.target.value })}
                  required
                >
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Mobile Money">Mobile Money</option>
                  <option value="Cash">Cash</option>
                    </select>
              </div>

              {/* Donor Information */}
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-gray-900">Donor Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="First Name"
                    className="input-field"
                    value={donationForm.donor_name.split(' ')[0] || ''}
                    onChange={(e) => {
                      const lastName = donationForm.donor_name.split(' ')[1] || ''
                      setDonationForm({ ...donationForm, donor_name: `${e.target.value} ${lastName}`.trim() })
                    }}
                    disabled={donationForm.is_anonymous}
                  />
                  <input
                    type="text"
                    placeholder="Last Name"
                    className="input-field"
                    value={donationForm.donor_name.split(' ')[1] || ''}
                    onChange={(e) => {
                      const firstName = donationForm.donor_name.split(' ')[0] || ''
                      setDonationForm({ ...donationForm, donor_name: `${firstName} ${e.target.value}`.trim() })
                    }}
                    disabled={donationForm.is_anonymous}
                  />
                </div>
                <input
                  type="email"
                  placeholder="Email Address"
                  className="input-field"
                  value={donationForm.donor_email}
                  onChange={(e) => setDonationForm({ ...donationForm, donor_email: e.target.value })}
                  disabled={donationForm.is_anonymous}
                />
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    checked={donationForm.is_anonymous}
                    onChange={(e) => setDonationForm({ ...donationForm, is_anonymous: e.target.checked })}
                  />
                  <span className="text-sm text-gray-900">Make this donation anonymous</span>
                </label>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
                <textarea
                  className="input-field"
                  rows="3"
                  placeholder="Any additional notes or prayer requests..."
                  value={donationForm.notes}
                  onChange={(e) => setDonationForm({ ...donationForm, notes: e.target.value })}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary text-lg py-3 disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Complete Donation'}
              </button>
            </form>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Giving Funds</h2>
              <div className="space-y-4">
                {funds.map((fund) => (
                <div key={fund.id} className="p-4 border border-gray-200 rounded-lg">
                  <h3 className="font-medium text-gray-900">{fund.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{fund.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recurring Giving Tab */}
      {activeTab === 'recurring' && (
        <div className="max-w-2xl">
          <h2 className="text-xl font-semibold mb-4">Set Up Recurring Giving</h2>
          <p className="text-gray-600 mb-6">
            Set up automatic recurring donations to support the church on a regular basis.
          </p>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-yellow-800 text-sm">
              <strong>Note:</strong> Recurring giving setup requires administrative approval. 
              Please contact the church office to set up your recurring donation.
            </p>
          </div>
          <div className="text-center">
            <button className="btn-primary" onClick={() => setActiveTab('give')}>
              Make a One-Time Donation Instead
            </button>
          </div>
        </div>
      )}

      {/* In-Kind Donations Tab */}
      {activeTab === 'inkind' && (
        <div className="max-w-2xl">
          <h2 className="text-xl font-semibold mb-4">In-Kind Donations</h2>
          <p className="text-gray-600 mb-6">
            Donate non-monetary items like building materials, food, clothing, or other goods to support the church and community.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-blue-800 text-sm">
              <strong>Contact Information:</strong> For in-kind donations, please contact the church office directly 
              to arrange drop-off and discuss the items you'd like to donate.
            </p>
          </div>
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900">Common In-Kind Donation Categories:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categories.map((category) => (
                <div key={category.id} className="p-3 border border-gray-200 rounded-lg">
                  <h4 className="font-medium text-gray-900">{category.name}</h4>
                  {category.description && (
                    <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                  )}
              </div>
              ))}
            </div>
              </div>
          <div className="text-center mt-6">
            <button className="btn-primary" onClick={() => setActiveTab('give')}>
              Make a Monetary Donation Instead
            </button>
          </div>
        </div>
      )}
    </div>
  )
} 