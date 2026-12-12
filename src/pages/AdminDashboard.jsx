import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import ChapterNav from '../components/ChapterNav';
import { API_URL } from '../config/api';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateEvent, setShowCreateEvent] = useState(false);

  const getAuthHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, usersRes, eventsRes, regsRes] = await Promise.all([
        axios.get(`${API_URL}/admin/stats`, getAuthHeader()),
        axios.get(`${API_URL}/admin/users`, getAuthHeader()),
        axios.get(`${API_URL}/events`, getAuthHeader()),
        axios.get(`${API_URL}/admin/registrations`, getAuthHeader())
      ]);

      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users);
      setEvents(eventsRes.data.events);
      setRegistrations(regsRes.data.registrations);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let user = null;
    try {
      user = JSON.parse(localStorage.getItem('user'));
    } catch {
      user = null;
    }
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchData();
  }, [fetchData, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth-change'));
    navigate('/');
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await axios.delete(`${API_URL}/admin/users/${id}`, getAuthHeader());
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const deleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    
    try {
      await axios.delete(`${API_URL}/events/${id}`, getAuthHeader());
      fetchData();
    } catch {
      toast.error('Failed to delete event');
    }
  };

  const updateRegistrationStatus = async (id, status) => {
    try {
      await axios.put(`${API_URL}/admin/registrations/${id}/status`, { status }, getAuthHeader());
      fetchData();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const deleteRegistration = async (id) => {
    if (!window.confirm('Are you sure you want to delete this registration?')) return;
    
    try {
      await axios.delete(`${API_URL}/admin/registrations/${id}`, getAuthHeader());
      fetchData();
    } catch {
      toast.error('Failed to delete registration');
    }
  };

  if (loading) {
    return (
      <div className="portal-page min-h-screen flex items-center justify-center">
        <ChapterNav />
        <div className="portal-muted text-lg">Loading dashboard…</div>
      </div>
    );
  }

  return (
    <div className="portal-page min-h-screen">
      <ChapterNav />

      <div className="portal-shell max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <span className="eyebrow">CHAPTER OPERATIONS</span>
            <h1 className="portal-title mb-0">Admin Dashboard</h1>
          </div>
          <button type="button" onClick={handleLogout} className="text-link">
            Logout ↗
          </button>
        </div>

        <div className="portal-tabs mb-6 flex flex-wrap gap-2">
          {['stats', 'users', 'events', 'registrations'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`portal-tab capitalize ${activeTab === tab ? 'is-active' : ''}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'stats' && stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard title="Total Users" value={stats.totalUsers} />
            <StatCard title="Total Events" value={stats.totalEvents} />
            <StatCard title="Total Registrations" value={stats.totalRegistrations} />
            <StatCard title="Pending Approvals" value={stats.pendingRegistrations} accent />
          </div>
        )}

        {activeTab === 'users' && (
          <div className="portal-card overflow-hidden">
            <div className="portal-card-head">
              <h2 className="portal-section-heading">Users</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="portal-table w-full">
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.email}</td>
                      <td>
                        <span className={`portal-badge ${user.role === 'admin' ? 'is-danger' : 'is-success'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="portal-muted">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        {user.role !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => deleteUser(user.id)}
                            className="portal-danger-link"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'events' && (
          <div className="portal-card">
            <div className="portal-card-head flex flex-wrap justify-between items-center gap-4">
              <h2 className="portal-section-heading">Events</h2>
              <button
                type="button"
                onClick={() => setShowCreateEvent(true)}
                className="button-link"
              >
                Create Event +
              </button>
            </div>
            
            {showCreateEvent && (
              <CreateEventModal 
                onClose={() => {
                  setShowCreateEvent(false);
                  fetchData();
                }} 
              />
            )}

            <div className="divide-y divide-white/10">
              {events.map((event) => (
                <div key={event.id} className="py-5">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-white">{event.title}</h3>
                      <p className="portal-muted mt-1">{event.description}</p>
                      <p className="text-sm portal-muted mt-2">
                        Date: {new Date(event.date).toLocaleDateString()} | 
                        Max Team Size: {event.max_team_size} | 
                        Fee: ₹{event.registration_fee || 0}
                      </p>
                      {event.qr_code_image && (
                        <div className="mt-3">
                          <img 
                            src={event.qr_code_image} 
                            alt="QR Code" 
                            className="w-32 h-32 object-contain bg-white border border-white/20 rounded-lg"
                          />
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteEvent(event.id)}
                      className="portal-danger-link shrink-0"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'registrations' && (
          <div className="portal-card overflow-hidden">
            <div className="portal-card-head">
              <h2 className="portal-section-heading">Registrations</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="portal-table w-full">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Leader</th>
                    <th>Team Size</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.map((reg) => (
                    <tr key={reg.id}>
                      <td>{reg.event_title}</td>
                      <td>
                        <div className="text-white">{reg.team_leader_name}</div>
                        <div className="portal-muted text-xs">{reg.team_leader_email}</div>
                      </td>
                      <td>{reg.team_size}</td>
                      <td>
                        {reg.payment_screenshot ? (
                          <a 
                            href={reg.payment_screenshot} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="portal-accent hover:underline"
                          >
                            View Screenshot
                          </a>
                        ) : (
                          <span className="portal-muted">No payment</span>
                        )}
                      </td>
                      <td>
                        <select
                          value={reg.status}
                          onChange={(e) => updateRegistrationStatus(reg.id, e.target.value)}
                          className={`portal-select portal-badge ${
                            reg.status === 'approved' ? 'is-success' :
                            reg.status === 'rejected' ? 'is-danger' :
                            'is-pending'
                          }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => deleteRegistration(reg.id)}
                          className="portal-danger-link"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, accent = false }) {
  return (
    <div className={`portal-stat ${accent ? 'is-accent' : ''}`}>
      <h3 className="portal-muted text-sm font-medium">{title}</h3>
      <p className="text-3xl font-bold mt-2 text-white">{value}</p>
    </div>
  );
}

function CreateEventModal({ onClose }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    maxTeamSize: 1,
    registrationFee: 0
  });
  const [qrCode, setQrCode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const data = new FormData();
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    if (qrCode) {
      if (!['image/jpeg', 'image/jpg', 'image/png'].includes(qrCode.type)) {
        setError('Only JPEG, JPG, and PNG images are allowed. PDFs are not accepted.');
        setLoading(false);
        return;
      }
      data.append('qrCode', qrCode);
    }

    try {
      await axios.post(`${API_URL}/events`, data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      toast.success('Event created successfully!');
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="portal-card max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <h3 className="portal-section-heading mb-6">Create New Event</h3>
        
        {error && (
          <div className="portal-alert mb-4">
            <p className="text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Event Title *"
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
            className="portal-input w-full"
            required
          />
          
          <textarea
            placeholder="Description *"
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            className="portal-input w-full"
            rows="3"
            required
          />
          
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({...formData, date: e.target.value})}
            className="portal-input w-full"
            required
          />
          
          <input
            type="number"
            placeholder="Max Team Size *"
            value={formData.maxTeamSize}
            onChange={(e) => setFormData({...formData, maxTeamSize: e.target.value})}
            className="portal-input w-full"
            min="1"
            required
          />
          
          <input
            type="number"
            placeholder="Registration Fee (₹)"
            value={formData.registrationFee}
            onChange={(e) => setFormData({...formData, registrationFee: e.target.value})}
            className="portal-input w-full"
            min="0"
          />
          
          <div>
            <label className="portal-label block mb-2">
              Payment QR Code (Only Images - JPG, JPEG, PNG)
            </label>
            <input
              type="file"
              onChange={(e) => setQrCode(e.target.files[0])}
              accept="image/jpeg,image/jpg,image/png"
              className="portal-input w-full"
            />
            <p className="mt-1 text-xs portal-muted">Maximum file size: 5MB. PDFs are not allowed.</p>
          </div>
          
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="text-link flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="button-link flex-1"
            >
              {loading ? 'Creating…' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
