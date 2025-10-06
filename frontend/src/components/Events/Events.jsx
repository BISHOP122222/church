import { useState, useEffect } from 'react'
import axios from 'axios'

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-xl w-full max-w-md">
        <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">{title}</h3>
        {children}
        <div className="flex justify-end mt-4">
          <button className="btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default function Events() {
  const [activeTab, setActiveTab] = useState('calendar')
  const [showAddEvent, setShowAddEvent] = useState(false)
  const [showAddVolunteer, setShowAddVolunteer] = useState(false)
  const [showBookRoom, setShowBookRoom] = useState(false)
  const [showEventDetails, setShowEventDetails] = useState(null)
  const [showEditEvent, setShowEditEvent] = useState(null)
  const [showVolunteerContact, setShowVolunteerContact] = useState(null)
  const [showVolunteerSchedule, setShowVolunteerSchedule] = useState(null)
  const [showRoomSchedule, setShowRoomSchedule] = useState(null)

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Fetch events from backend
  useEffect(() => {
    setLoading(true)
    axios.get('/api/events', { withCredentials: true })
      .then(res => setEvents(res.data))
      .catch(() => setError('Failed to load events'))
      .finally(() => setLoading(false))
  }, [])

  // Add Event
  const [newEvent, setNewEvent] = useState({
    title: '', date: '', time: '', type: '', attendees: 0, volunteers: 0, room: '', status: 'Confirmed'
  })
  const handleAddEvent = async (e) => {
    e.preventDefault();
    setLoading(true)
    setError('')
    try {
      const res = await axios.post('/api/events', newEvent, { withCredentials: true })
      setEvents([res.data, ...events])
      setShowAddEvent(false)
      setNewEvent({ title: '', date: '', time: '', type: '', attendees: 0, volunteers: 0, room: '', status: 'Confirmed' })
    } catch {
      setError('Failed to add event')
    } finally {
      setLoading(false)
    }
  }

  // Edit Event
  const handleEditEvent = async (e) => {
    e.preventDefault();
    setLoading(true)
    setError('')
    try {
      const res = await axios.put(`/api/events/${showEditEvent.id}`, showEditEvent, { withCredentials: true })
      setEvents(events.map(ev => ev.id === res.data.id ? res.data : ev))
      setShowEditEvent(null)
    } catch {
      setError('Failed to update event')
    } finally {
      setLoading(false)
    }
  }

  // Delete Event
  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Delete this event?')) return
    setLoading(true)
    setError('')
    try {
      await axios.delete(`/api/events/${id}`, { withCredentials: true })
      setEvents(events.filter(ev => ev.id !== id))
    } catch {
      setError('Failed to delete event')
    } finally {
      setLoading(false)
    }
  }

  // Remove hardcoded volunteers
  const [volunteers, setVolunteers] = useState([]);
  const [members, setMembers] = useState([]); // For selecting member when adding volunteer

  // Fetch volunteers and members from backend
  useEffect(() => {
    if (activeTab === 'volunteers') {
      axios.get('/api/finance/volunteers', { withCredentials: true })
        .then(res => setVolunteers(res.data))
        .catch(() => setVolunteers([]));
      axios.get('/api/members/category/member', { withCredentials: true })
        .then(res => setMembers(res.data))
        .catch(() => setMembers([]));
    }
  }, [activeTab]);

  // Remove hardcoded rooms
  const [rooms, setRooms] = useState([]);
  // Fetch rooms from backend
  useEffect(() => {
    if (activeTab === 'rooms') {
      axios.get('/api/events/rooms', { withCredentials: true })
        .then(res => setRooms(res.data))
        .catch(() => setRooms([]));
    }
  }, [activeTab]);

  // Add Room Modal logic
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [newRoom, setNewRoom] = useState({ name: '', capacity: '' });
  const handleAddRoom = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/events/rooms', newRoom, { withCredentials: true });
      setShowAddRoom(false);
      setNewRoom({ name: '', capacity: '' });
      const res = await axios.get('/api/events/rooms', { withCredentials: true });
      setRooms(res.data);
    } catch {}
  };
  // Edit Room Modal logic
  const [showEditRoom, setShowEditRoom] = useState(null);
  const handleEditRoom = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/api/events/rooms/${showEditRoom.id}`, showEditRoom, { withCredentials: true });
      setShowEditRoom(null);
      const res = await axios.get('/api/events/rooms', { withCredentials: true });
      setRooms(res.data);
    } catch {}
  };
  // Delete Room
  const handleDeleteRoom = async (id) => {
    if (!window.confirm('Delete this room?')) return;
    try {
      await axios.delete(`/api/events/rooms/${id}`, { withCredentials: true });
      const res = await axios.get('/api/events/rooms', { withCredentials: true });
      setRooms(res.data);
    } catch {}
  };

  // Add Volunteer Modal logic
  const [newVolunteer, setNewVolunteer] = useState({ member_id: '', role: '', events: '', availability: 'Available', phone: '', history: '' });
  const handleAddVolunteer = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/finance/volunteers', newVolunteer, { withCredentials: true });
    setShowAddVolunteer(false);
      setNewVolunteer({ member_id: '', role: '', events: '', availability: 'Available', phone: '', history: '' });
      // Refresh volunteers
      const res = await axios.get('/api/finance/volunteers', { withCredentials: true });
      setVolunteers(res.data);
    } catch {
      // handle error
    }
  };

  // Book Room Modal logic
  const [newBooking, setNewBooking] = useState({ room: '', date: '', time: '' });
  const handleBookRoom = async (e) => {
    e.preventDefault();
    try {
      const roomId = rooms.find(r => r.name === newBooking.room)?.id;
      if (!roomId) return;
      await axios.post(`/api/events/rooms/${roomId}/book`, { next_booking: `${newBooking.date} ${newBooking.time}` }, { withCredentials: true });
    setShowBookRoom(false);
    setNewBooking({ room: '', date: '', time: '' });
      const res = await axios.get('/api/events/rooms', { withCredentials: true });
      setRooms(res.data);
    } catch {}
  };

  const upcomingEvents = events.filter(event => new Date(event.date) >= new Date()).slice(0, 5)

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Events & Scheduling</h1>
        <p className="text-gray-600">Manage church events, volunteer schedules, and room bookings.</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Upcoming Events</p>
              <p className="text-2xl font-bold text-blue-600">{upcomingEvents.length}</p>
            </div>
            <div className="text-3xl">📅</div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Volunteers</p>
              <p className="text-2xl font-bold text-green-600">{volunteers.filter(v => v.availability === 'Available').length}</p>
            </div>
            <div className="text-3xl">👥</div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Available Rooms</p>
              <p className="text-2xl font-bold text-purple-600">{rooms.filter(r => r.status === 'Available').length}</p>
            </div>
            <div className="text-3xl">🏢</div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">This Week's Events</p>
              <p className="text-2xl font-bold text-orange-600">{events.length}</p>
            </div>
            <div className="text-3xl">🎯</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'calendar', name: 'Calendar', count: events.length },
            { id: 'volunteers', name: 'Volunteers', count: volunteers.length },
            { id: 'rooms', name: 'Rooms', count: rooms.length }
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
              <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2.5 rounded-full text-xs">
                {tab.count}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Calendar Tab */}
      {activeTab === 'calendar' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Event Calendar</h2>
            <button onClick={() => setShowAddEvent(true)} className="btn-primary">Schedule Event</button>
          </div>

          <div className="card">
            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-6 text-center text-gray-500">Loading events...</div>
              ) : error ? (
                <div className="p-6 text-center text-red-500">{error}</div>
              ) : events.length === 0 ? (
                <div className="p-6 text-center text-gray-500">No events found. Click "Schedule Event" to get started.</div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attendees</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Volunteers</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {events.map((event) => (
                      <tr key={event.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{event.title}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{event.date ? new Date(event.date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''}</div>
                          <div className="text-sm text-gray-500">{event.time}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            event.type === 'Service' ? 'bg-blue-100 text-blue-800' :
                            event.type === 'Youth' ? 'bg-green-100 text-green-800' :
                            'bg-purple-100 text-purple-800'
                          }`}>
                            {event.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{event.room}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{event.attendees}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{event.volunteers}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                            {event.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-primary-600 hover:text-primary-900 mr-3" onClick={() => setShowEditEvent(event)}>Edit</button>
                          <button className="text-gray-600 hover:text-gray-900" onClick={() => setShowEventDetails(event)}>Details</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Volunteers Tab */}
      {activeTab === 'volunteers' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Volunteer Management</h2>
            <button onClick={() => setShowAddVolunteer(true)} className="btn-primary">Add Volunteer</button>
          </div>

          <div className="card">
            <div className="overflow-x-auto">
              {volunteers.length === 0 ? (
                <div className="p-6 text-center text-gray-500">No volunteers found. Click "Add Volunteer" to get started.</div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Events</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Availability</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {volunteers.map((volunteer) => (
                      <tr key={volunteer.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{members.find(m => m.id === volunteer.member_id)?.name || volunteer.member_id}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{volunteer.role}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{volunteer.events}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${volunteer.availability === 'Available' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{volunteer.availability}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-primary-600 hover:text-primary-900 mr-3">Schedule</button>
                          <a className="text-gray-600 hover:text-gray-900" href={`tel:${volunteer.phone}`}>Contact</a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Rooms Tab */}
      {activeTab === 'rooms' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Room & Resource Management</h2>
            <button onClick={() => setShowAddRoom(true)} className="btn-primary">Add Room</button>
          </div>

          <div className="card">
            <div className="overflow-x-auto">
              {rooms.length === 0 ? (
                <div className="p-6 text-center text-gray-500 flex flex-col items-center">
                  <div>No rooms found. Click below to add your first room.</div>
                  <button onClick={() => setShowAddRoom(true)} className="btn-primary mt-4">Add Room</button>
                </div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Capacity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Next Booking</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {rooms.map((room) => (
                      <tr key={room.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{room.name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{room.capacity} people</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${room.status === 'Available' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{room.status}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{room.next_booking}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-primary-600 hover:text-primary-900 mr-3" onClick={() => setShowBookRoom(true) || setNewBooking({ room: room.name, date: '', time: '' })}>Book</button>
                          <button className="text-gray-600 hover:text-gray-900 mr-3" onClick={() => setShowEditRoom(room)}>Edit</button>
                          <button className="text-red-600 hover:text-red-900" onClick={() => handleDeleteRoom(room.id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add modals for Schedule Event, Add Volunteer, Book Room */}
      {showAddEvent && (
        <Modal open={showAddEvent} onClose={() => setShowAddEvent(false)} title="Schedule Event">
          <form onSubmit={handleAddEvent}>
            <input className="input-field mb-2" type="text" placeholder="Title" value={newEvent.title} onChange={e => setNewEvent({ ...newEvent, title: e.target.value })} required />
            <input className="input-field mb-2" type="date" value={newEvent.date} onChange={e => setNewEvent({ ...newEvent, date: e.target.value })} required />
            <input className="input-field mb-2" type="time" value={newEvent.time} onChange={e => setNewEvent({ ...newEvent, time: e.target.value })} required />
            <input className="input-field mb-2" type="text" placeholder="Type" value={newEvent.type} onChange={e => setNewEvent({ ...newEvent, type: e.target.value })} required />
            <input className="input-field mb-2" type="number" placeholder="Attendees" value={newEvent.attendees} onChange={e => setNewEvent({ ...newEvent, attendees: e.target.value })} min="0" required />
            <input className="input-field mb-2" type="number" placeholder="Volunteers" value={newEvent.volunteers} onChange={e => setNewEvent({ ...newEvent, volunteers: e.target.value })} min="0" required />
            <input className="input-field mb-2" type="text" placeholder="Room" value={newEvent.room} onChange={e => setNewEvent({ ...newEvent, room: e.target.value })} required />
            <select className="input-field mb-2" value={newEvent.status} onChange={e => setNewEvent({ ...newEvent, status: e.target.value })}>
              <option value="Confirmed">Confirmed</option>
              <option value="Pending">Pending</option>
            </select>
            <button className="btn-primary w-full" type="submit">Add Event</button>
          </form>
        </Modal>
      )}

      {showAddVolunteer && (
        <Modal open={showAddVolunteer} onClose={() => setShowAddVolunteer(false)} title="Add Volunteer">
          <form onSubmit={handleAddVolunteer}>
            <select className="input-field mb-2" value={newVolunteer.member_id} onChange={e => setNewVolunteer({ ...newVolunteer, member_id: e.target.value })} required>
              <option value="">Select Member</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <input className="input-field mb-2" type="text" placeholder="Role" value={newVolunteer.role} onChange={e => setNewVolunteer({ ...newVolunteer, role: e.target.value })} required />
            <input className="input-field mb-2" type="text" placeholder="Events (comma separated)" value={newVolunteer.events} onChange={e => setNewVolunteer({ ...newVolunteer, events: e.target.value })} required />
            <select className="input-field mb-2" value={newVolunteer.availability} onChange={e => setNewVolunteer({ ...newVolunteer, availability: e.target.value })}>
              <option value="Available">Available</option>
              <option value="Unavailable">Unavailable</option>
            </select>
            <input className="input-field mb-2" type="text" placeholder="Phone" value={newVolunteer.phone} onChange={e => setNewVolunteer({ ...newVolunteer, phone: e.target.value })} required />
            <input className="input-field mb-2" type="text" placeholder="History/Notes" value={newVolunteer.history} onChange={e => setNewVolunteer({ ...newVolunteer, history: e.target.value })} />
            <button className="btn-primary w-full" type="submit">Add Volunteer</button>
          </form>
        </Modal>
      )}

      {showBookRoom && (
        <Modal open={showBookRoom} onClose={() => setShowBookRoom(false)} title="Book Room">
          <form onSubmit={handleBookRoom}>
            {rooms.filter(r => r.status === 'Available').length === 0 ? (
              <div className="text-gray-500 mb-2">No available rooms to book.</div>
            ) : (
            <select className="input-field mb-2" value={newBooking.room} onChange={e => setNewBooking({ ...newBooking, room: e.target.value })} required>
              <option value="">Select Room</option>
                {rooms.filter(r => r.status === 'Available').map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
            </select>
            )}
            <input className="input-field mb-2" type="date" value={newBooking.date} onChange={e => setNewBooking({ ...newBooking, date: e.target.value })} required />
            <input className="input-field mb-2" type="time" value={newBooking.time} onChange={e => setNewBooking({ ...newBooking, time: e.target.value })} required />
            <button className="btn-primary w-full" type="submit" disabled={rooms.filter(r => r.status === 'Available').length === 0}>Book Room</button>
          </form>
        </Modal>
      )}

      {showEditEvent && (
        <Modal open={!!showEditEvent} onClose={() => setShowEditEvent(null)} title="Edit Event">
          <form onSubmit={handleEditEvent}>
            <input className="input-field mb-2" type="text" placeholder="Title" value={showEditEvent.title} onChange={e => setShowEditEvent({ ...showEditEvent, title: e.target.value })} required />
            <input className="input-field mb-2" type="date" value={showEditEvent.date} onChange={e => setShowEditEvent({ ...showEditEvent, date: e.target.value })} required />
            <input className="input-field mb-2" type="time" value={showEditEvent.time} onChange={e => setShowEditEvent({ ...showEditEvent, time: e.target.value })} required />
            <input className="input-field mb-2" type="text" placeholder="Type" value={showEditEvent.type} onChange={e => setShowEditEvent({ ...showEditEvent, type: e.target.value })} required />
            <input className="input-field mb-2" type="number" placeholder="Attendees" value={showEditEvent.attendees} onChange={e => setShowEditEvent({ ...showEditEvent, attendees: e.target.value })} min="0" required />
            <input className="input-field mb-2" type="number" placeholder="Volunteers" value={showEditEvent.volunteers} onChange={e => setShowEditEvent({ ...showEditEvent, volunteers: e.target.value })} min="0" required />
            <input className="input-field mb-2" type="text" placeholder="Room" value={showEditEvent.room} onChange={e => setShowEditEvent({ ...showEditEvent, room: e.target.value })} required />
            <select className="input-field mb-2" value={showEditEvent.status} onChange={e => setShowEditEvent({ ...showEditEvent, status: e.target.value })}>
              <option value="Confirmed">Confirmed</option>
              <option value="Pending">Pending</option>
            </select>
            {error && <div className="text-red-500 text-sm mb-2">{error}</div>}
            <button className="btn-primary w-full" type="submit">Save Changes</button>
          </form>
        </Modal>
      )}
      {showEventDetails && (
        <Modal open={!!showEventDetails} onClose={() => setShowEventDetails(null)} title="Event Details">
          <div className="space-y-2">
            <div><b>Title:</b> {showEventDetails.title}</div>
            <div><b>Date:</b> {showEventDetails.date}</div>
            <div><b>Time:</b> {showEventDetails.time}</div>
            <div><b>Type:</b> {showEventDetails.type}</div>
            <div><b>Room:</b> {showEventDetails.room}</div>
            <div><b>Attendees:</b> {showEventDetails.attendees}</div>
            <div><b>Volunteers:</b> {showEventDetails.volunteers}</div>
            <div><b>Status:</b> {showEventDetails.status}</div>
          </div>
        </Modal>
      )}
      {showAddRoom && (
        <Modal open={showAddRoom} onClose={() => setShowAddRoom(false)} title="Add Room">
          <form onSubmit={handleAddRoom}>
            <input className="input-field mb-2" type="text" placeholder="Room Name" value={newRoom.name} onChange={e => setNewRoom({ ...newRoom, name: e.target.value })} required />
            <input className="input-field mb-2" type="number" placeholder="Capacity" value={newRoom.capacity} onChange={e => setNewRoom({ ...newRoom, capacity: e.target.value })} required />
            <button className="btn-primary w-full" type="submit">Add Room</button>
          </form>
        </Modal>
      )}
      {showEditRoom && (
        <Modal open={!!showEditRoom} onClose={() => setShowEditRoom(null)} title="Edit Room">
          <form onSubmit={handleEditRoom}>
            <input className="input-field mb-2" type="text" placeholder="Room Name" value={showEditRoom.name} onChange={e => setShowEditRoom({ ...showEditRoom, name: e.target.value })} required />
            <input className="input-field mb-2" type="number" placeholder="Capacity" value={showEditRoom.capacity} onChange={e => setShowEditRoom({ ...showEditRoom, capacity: e.target.value })} required />
            <button className="btn-primary w-full" type="submit">Save Changes</button>
          </form>
        </Modal>
      )}
    </div>
  )
} 