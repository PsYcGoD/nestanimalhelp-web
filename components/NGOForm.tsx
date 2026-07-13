'use client';

import { useState } from 'react';

interface FormData {
  name: string;
  email: string;
  phone: string;
  type: 'donate' | 'volunteer' | 'adopt' | 'contact';
  amount?: string;
  message: string;
}

export default function NGOForm() {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    type: 'contact',
    amount: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission here
    console.log('Form submitted:', formData);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="max-w-md mx-auto p-8 bg-green-50 rounded-lg text-center">
        <h2 className="text-2xl font-bold text-green-800 mb-2">Thank You! 💖</h2>
        <p className="text-green-600">
          We've received your {formData.type} request. We'll be in touch soon!
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        🐾 Help Animals in Need
      </h2>

      {/* Type Selection */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">I want to:</label>
        <select
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value as FormData['type'] })}
          className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
        >
          <option value="donate">💰 Donate</option>
          <option value="volunteer">🤝 Volunteer</option>
          <option value="adopt">🏠 Adopt a Pet</option>
          <option value="contact">�  Contact Us</option>
        </select>
      </div>

      {/* Name */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
          placeholder="John Doe"
        />
      </div>

      {/* Email */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
        <input
          type="email"
          required
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
          placeholder="john@example.com"
        />
      </div>

      {/* Phone */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
        <input
          type="tel"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
          placeholder="+91 9876543210"
        />
      </div>

      {/* Donation Amount (only shown for donate type) */}
      {formData.type === 'donate' && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Donation Amount (₹)</label>
          <div className="grid grid-cols-4 gap-2 mb-2">
            {['500', '1000', '2500', '5000'].map((amount) => (
              <button
                key={amount}
                type="button"
                onClick={() => setFormData({ ...formData, amount })}
                className={`p-2 rounded-md border transition-colors ${
                  formData.amount === amount
                    ? 'bg-green-500 text-white border-green-500'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-green-50'
                }`}
              >
                ₹{amount}
              </button>
            ))}
          </div>
          <input
            type="number"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
            placeholder="Or custom amount"
          />
        </div>
      )}

      {/* Message */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {formData.type === 'volunteer' ? 'Tell us about yourself' : 
           formData.type === 'adopt' ? 'Which animal are you interested in?' : 'Message'}
        </label>
        <textarea
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          rows={4}
          className="w2full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
          placeholder="Your message here..."
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-md transition-colors"
      >
        {formData.type === 'donate' && 'Donate Now \u2764\uFE0F'}
        {formData.type === 'volunteer' && 'Join as Volunteer 🤝'}
        {formData.type === 'adopt' && 'Start Adoption Process 🏠'}
        {formData.type === 'contact' && 'Send Message 📨'}
      </button>

      <p className="text-xs text-gray-500 mt-4 text-center">
        Your information is secure and will never be shared.
      </p>
    </form>
  );
}