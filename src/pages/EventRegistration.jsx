import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';

import { API_URL } from '../config/api';
import ChapterNav from '../components/ChapterNav';

export default function EventRegistration() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [teamSize, setTeamSize] = useState(1);
  const [formData, setFormData] = useState({
    teamLeaderName: '',
    teamLeaderEmail: '',
    teamLeaderContact: '',
    transactionId: ''
  });
  const [teamMembers, setTeamMembers] = useState([]);
  const [paymentScreenshot, setPaymentScreenshot] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchEvent = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/events/${eventId}`);
      setEvent(response.data.event);
    } catch {
      setError('Failed to load event details');
    }
  }, [eventId]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  const handleTeamSizeChange = (size) => {
    setTeamSize(size);
    setTeamMembers((prev) =>
      size > 1
        ? Array.from({ length: size - 1 }, (_, i) => prev[i] || { name: '', email: '', contact: '' })
        : []
    );
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleMemberChange = (index, field, value) => {
    const updated = [...teamMembers];
    updated[index] = { ...updated[index], [field]: value };
    setTeamMembers(updated);
    setError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        setError('Only image files (JPEG, JPG, PNG) are allowed. PDFs are not accepted.');
        e.target.value = '';
        return;
      }
      
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('File size too large. Maximum size allowed is 5MB.');
        e.target.value = '';
        return;
      }
      
      setPaymentScreenshot(file);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate email
    if (!formData.teamLeaderEmail.endsWith('@abes.ac.in')) {
      setError('Team leader email must end with @abes.ac.in');
      setLoading(false);
      return;
    }

    // Validate contact number (10 digits)
    const contactRegex = /^\d{10}$/;
    if (!contactRegex.test(formData.teamLeaderContact)) {
      setError('Team leader contact must be a valid 10-digit number');
      setLoading(false);
      return;
    }

    // Validate team members
    for (let i = 0; i < teamMembers.length; i++) {
      const member = teamMembers[i];
      
      if (!member.name || !member.email || !member.contact) {
        setError(`Please fill all details for Team Member ${i + 1}`);
        setLoading(false);
        return;
      }
      
      if (!member.email.endsWith('@abes.ac.in')) {
        setError(`Team Member ${i + 1} email must end with @abes.ac.in`);
        setLoading(false);
        return;
      }
      
      if (!contactRegex.test(member.contact)) {
        setError(`Team Member ${i + 1} contact must be a valid 10-digit number`);
        setLoading(false);
        return;
      }
    }

    // Validate payment for paid events
    if (event.registration_fee > 0) {
      if (!paymentScreenshot) {
        setError('Payment screenshot is required for this event');
        setLoading(false);
        return;
      }
      if (!formData.transactionId.trim()) {
        setError('Transaction ID is required');
        setLoading(false);
        return;
      }
    }

    try {
      const token = localStorage.getItem('token');
      const formDataToSend = new FormData();
      
      formDataToSend.append('eventId', eventId);
      formDataToSend.append('teamSize', teamSize);
      formDataToSend.append('teamLeaderName', formData.teamLeaderName);
      formDataToSend.append('teamLeaderEmail', formData.teamLeaderEmail);
      formDataToSend.append('teamLeaderContact', formData.teamLeaderContact);
      formDataToSend.append('transactionId', formData.transactionId);
      
      if (teamMembers.length > 0) {
        formDataToSend.append('teamMembers', JSON.stringify(teamMembers));
      }
      
      if (paymentScreenshot) {
        formDataToSend.append('paymentScreenshot', paymentScreenshot);
      }

      await axios.post(`${API_URL}/registrations`, formDataToSend, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Registration submitted successfully! Await admin approval.');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!event) {
    return (
      <div className="portal-page min-h-screen flex items-center justify-center">
        <ChapterNav />
        <div className="portal-muted text-lg">Loading event details…</div>
      </div>
    );
  }

  return (
    <div className="portal-page min-h-screen">
      <ChapterNav />
      <div className="portal-shell max-w-3xl mx-auto">
        <div className="portal-card">
          <span className="eyebrow">EVENT REGISTRATION</span>
          <h1 className="portal-title mb-2">{event.title}</h1>
          <p className="portal-muted mb-6">{event.description}</p>
          
          {event.registration_fee > 0 && (
            <div className="portal-subcard mb-6">
              <p className="portal-accent font-semibold">
                Registration Fee: ₹{event.registration_fee}
              </p>
              {event.qr_code_image && (
                <div className="mt-4">
                  <p className="text-sm portal-muted mb-2">Scan to pay:</p>
                  <img 
                    src={event.qr_code_image} 
                    alt="Payment QR Code" 
                    className="w-48 h-48 object-contain bg-white rounded-xl border border-white/20"
                  />
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="portal-alert mb-6">
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="portal-form space-y-6">
            <div>
              <label className="portal-label block mb-2">
                Team Size (Max: {event.max_team_size})
              </label>
              <select
                value={teamSize}
                onChange={(e) => handleTeamSizeChange(Number(e.target.value))}
                className="portal-input w-full"
                required
              >
                {Array.from({ length: event.max_team_size }, (_, i) => i + 1).map((size) => (
                  <option key={size} value={size}>
                    {size} {size === 1 ? 'Member (Solo)' : 'Members'}
                  </option>
                ))}
              </select>
            </div>

            <div className="portal-divider pt-6">
              <h3 className="portal-section-heading mb-4">Team Leader Details</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="portal-label block mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="teamLeaderName"
                    value={formData.teamLeaderName}
                    onChange={handleChange}
                    required
                    className="portal-input w-full"
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <label className="portal-label block mb-2">
                    Email (@abes.ac.in) *
                  </label>
                  <input
                    type="email"
                    name="teamLeaderEmail"
                    value={formData.teamLeaderEmail}
                    onChange={handleChange}
                    required
                    className="portal-input w-full"
                    placeholder="your.email@abes.ac.in"
                  />
                </div>

                <div>
                  <label className="portal-label block mb-2">
                    Contact Number (10 digits) *
                  </label>
                  <input
                    type="tel"
                    name="teamLeaderContact"
                    value={formData.teamLeaderContact}
                    onChange={handleChange}
                    required
                    pattern="\d{10}"
                    maxLength="10"
                    className="portal-input w-full"
                    placeholder="9876543210"
                  />
                </div>
              </div>
            </div>

            {teamMembers.length > 0 && (
              <div className="portal-divider pt-6">
                <h3 className="portal-section-heading mb-4">Team Members</h3>
                
                {teamMembers.map((member, index) => (
                  <div key={index} className="portal-subcard mb-4">
                    <h4 className="portal-label mb-3">Member {index + 1}</h4>
                    
                    <div className="space-y-4">
                      <input
                        type="text"
                        placeholder="Full Name *"
                        value={member.name}
                        onChange={(e) => handleMemberChange(index, 'name', e.target.value)}
                        required
                        className="portal-input w-full"
                      />
                      
                      <input
                        type="email"
                        placeholder="Email (@abes.ac.in) *"
                        value={member.email}
                        onChange={(e) => handleMemberChange(index, 'email', e.target.value)}
                        required
                        className="portal-input w-full"
                      />
                      
                      <input
                        type="tel"
                        placeholder="Contact Number (10 digits) *"
                        value={member.contact}
                        onChange={(e) => handleMemberChange(index, 'contact', e.target.value)}
                        required
                        pattern="\d{10}"
                        maxLength="10"
                        className="portal-input w-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {event.registration_fee > 0 && (
              <div className="portal-divider pt-6">
                <h3 className="portal-section-heading mb-4">Payment Details</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="portal-label block mb-2">
                      Payment Screenshot (Images Only) *
                    </label>
                    <input
                      type="file"
                      onChange={handleFileChange}
                      accept="image/jpeg,image/jpg,image/png"
                      required
                      className="portal-input w-full"
                    />
                    <p className="mt-2 text-xs portal-muted">
                      Only JPEG, JPG, PNG images allowed. Max size: 5MB. PDFs are not accepted.
                    </p>
                  </div>

                  <div>
                    <label className="portal-label block mb-2">
                      Transaction ID *
                    </label>
                    <input
                      type="text"
                      name="transactionId"
                      value={formData.transactionId}
                      onChange={handleChange}
                      required
                      className="portal-input w-full"
                      placeholder="Enter UPI Transaction ID"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-4">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="text-link flex-1"
              >
                Cancel
              </button>
              
              <button
                type="submit"
                disabled={loading}
                className="button-link flex-1"
              >
                {loading ? 'Submitting…' : 'Submit Registration ↗'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
