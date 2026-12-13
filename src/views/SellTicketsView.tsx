import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { TicketListing } from '../types';
import {
  Ticket,
  PlusCircle,
  Search,
  Phone,
  MessageCircle,
  Calendar,
  MapPin,
  X,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const SellTicketsView: React.FC = () => {
  const { tickets, postTicket, toggleTicketStatus, deleteTicket, currentUser } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TicketListing['category']>('Bus');
  const [routeOrVenue, setRouteOrVenue] = useState('');
  const [validDate, setValidDate] = useState(new Date().toISOString().split('T')[0]);
  const [originalPrice, setOriginalPrice] = useState('');
  const [offeredPrice, setOfferedPrice] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [description, setDescription] = useState('');
  const [contactPhone, setContactPhone] = useState(currentUser?.phone || '');
  const [formError, setFormError] = useState('');

  const filteredTickets = tickets.filter(t => {
    const target = `${t.title} ${t.routeOrVenue || ''} ${t.description} ${t.sellerName}`.toLowerCase();
    if (searchQuery && !target.includes(searchQuery.toLowerCase())) return false;
    if (selectedCategory !== 'ALL' && t.category !== selectedCategory) return false;
    if (selectedStatus !== 'ALL' && t.status !== selectedStatus) return false;
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!title.trim() || !offeredPrice) {
      setFormError('Please enter ticket details and offered price.');
      return;
    }

    const res = await postTicket({
      title: title.trim(),
      category,
      routeOrVenue: routeOrVenue.trim() || undefined,
      validDate,
      originalPrice: Number(originalPrice) || Number(offeredPrice),
      offeredPrice: Number(offeredPrice),
      quantity: Math.max(1, Number(quantity) || 1),
      description: description.trim(),
      contactPhone: contactPhone.trim() || currentUser?.phone || '',
    });

    if (!res.success) {
      setFormError(res.error || 'Could not post ticket.');
      return;
    }

    try {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    } catch {
      // ignore
    }

    setTitle('');
    setRouteOrVenue('');
    setOriginalPrice('');
    setOfferedPrice('');
    setQuantity('1');
    setDescription('');
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-emerald-950 rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1 rounded-full text-xs font-bold mb-2">
            <Ticket className="w-3.5 h-3.5 text-amber-300" />
            Campus Ticket Exchange
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">Sell &amp; Buy Unused Tickets</h1>
          <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-xl">
            Have an extra bus, train, flight, or event ticket? List it here for fellow campus students &amp; drivers at a fair price.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 shrink-0 transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Sell a Ticket
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search bus, train, route, or event ticket..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 bg-slate-50 text-slate-700"
          >
            <option value="ALL">All Types</option>
            <option value="Bus">🚌 Bus</option>
            <option value="Train">🚆 Train</option>
            <option value="Flight">✈️ Flight</option>
            <option value="Event">🎟️ Event</option>
            <option value="Other">🎫 Other</option>
          </select>

          <select
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
            className="px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 bg-slate-50 text-slate-700"
          >
            <option value="ALL">All Status</option>
            <option value="AVAILABLE">Available</option>
            <option value="SOLD">Sold</option>
          </select>
        </div>
      </div>

      {/* Tickets Grid */}
      {filteredTickets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
          <Ticket className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No tickets listed right now</p>
          <p className="text-xs text-slate-400">Click &quot;Sell a Ticket&quot; to post an unused bus, train, or event ticket.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTickets.map(t => {
            const isOwner = t.sellerId === currentUser?.id || currentUser?.role === 'admin';
            const discountPct =
              t.originalPrice > t.offeredPrice
                ? Math.round(((t.originalPrice - t.offeredPrice) / t.originalPrice) * 100)
                : 0;

            return (
              <div
                key={t.id}
                className={`bg-white rounded-2xl border p-5 flex flex-col justify-between space-y-4 transition-all ${
                  t.status === 'SOLD' ? 'border-slate-200 opacity-70' : 'border-emerald-200/80 shadow-xs hover:shadow-md'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {t.category}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          t.status === 'AVAILABLE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {t.status === 'AVAILABLE' ? 'Available' : 'Sold'}
                      </span>
                      {discountPct > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">
                          {discountPct}% OFF
                        </span>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-lg font-black text-emerald-700">₹{t.offeredPrice}</div>
                      {t.originalPrice > t.offeredPrice && (
                        <div className="text-[11px] text-slate-400 line-through">₹{t.originalPrice}</div>
                      )}
                    </div>
                  </div>

                  <h3 className="font-extrabold text-base text-slate-900">{t.title}</h3>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Valid Date: <strong>{t.validDate}</strong>
                    </span>
                    {t.routeOrVenue && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {t.routeOrVenue}
                      </span>
                    )}
                    <span className="font-semibold text-slate-700">Qty: {t.quantity}</span>
                  </div>

                  {t.description && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {t.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-slate-500">
                    Seller: <strong className="text-slate-800">{t.sellerName}</strong>
                  </div>

                  <div className="flex items-center gap-2">
                    {isOwner ? (
                      <>
                        <button
                          type="button"
                          onClick={() => toggleTicketStatus(t.id)}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          {t.status === 'AVAILABLE' ? 'Mark Sold' : 'Mark Available'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTicket(t.id)}
                          className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200"
                          title="Delete listing"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <a
                          href={`tel:${t.contactPhone}`}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1"
                        >
                          <Phone className="w-3.5 h-3.5" /> Call
                        </a>
                        <a
                          href={`https://wa.me/${t.contactPhone.replace(/\D/g, '')}?text=${encodeURIComponent(
                            `Hi ${t.sellerName}, I saw your ticket "${t.title}" for ${t.validDate} on UniRide at ₹${t.offeredPrice}. Is it still available?`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Post Ticket Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 max-h-[92dvh] flex flex-col">
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold">Sell an Unused Ticket</h2>
                <p className="text-[11px] text-slate-300">Share your ticket details with campus students &amp; drivers</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1.5 rounded-lg hover:bg-white/15">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-3.5">
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Ticket of What *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. ASTC AC Bus Ticket (Tezpur to Guwahati)"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as TicketListing['category'])}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="Bus">Bus</option>
                    <option value="Train">Train</option>
                    <option value="Flight">Flight</option>
                    <option value="Event">Event</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Date Valid / Travel Date *</label>
                  <input
                    type="date"
                    required
                    value={validDate}
                    onChange={e => setValidDate(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Route / Venue (Optional)</label>
                <input
                  type="text"
                  value={routeOrVenue}
                  onChange={e => setRouteOrVenue(e.target.value)}
                  placeholder="e.g. ISBT Tezpur → Paltan Bazar (8:30 AM)"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Original Price (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={originalPrice}
                    onChange={e => setOriginalPrice(e.target.value)}
                    placeholder="500"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Offered Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={offeredPrice}
                    onChange={e => setOfferedPrice(e.target.value)}
                    placeholder="350"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={quantity}
                    onChange={e => setQuantity(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Seat number, departure time, PNR/transfer info, reason for selling..."
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Contact Phone</label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={e => setContactPhone(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl"
                >
                  Post Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
