import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LostItemReport } from '../types';
import {
  HelpCircle,
  PlusCircle,
  Search,
  CheckCircle2,
  AlertTriangle,
  Phone,
  MessageCircle,
  Clock,
  Car,
  Tag,
  Shield,
  X,
  Sparkles,
  Upload
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const LostAndFoundView: React.FC = () => {
  const { lostItems, reportLostItem, toggleLostItemStatus, currentUser, drivers } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // Form states
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState<LostItemReport['category']>('Electronics');
  const [reportType, setReportType] = useState<'LOST' | 'FOUND'>('LOST');
  const [photoData, setPhotoData] = useState('');
  const [rideRoute, setRideRoute] = useState('');
  const [dateLost, setDateLost] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [rewardOffered, setRewardOffered] = useState('');
  const [contactPhone, setContactPhone] = useState(currentUser?.phone || '');

  const filteredItems = lostItems.filter(item => {
    const searchTarget = `${item.itemName} ${item.vehicleNumber || ''} ${item.driverName || ''} ${item.photoData && (
                    <img src={item.photoData} alt={item.itemName} className="mb-2 max-h-40 rounded-xl object-cover border border-slate-200" />
                  )}
                  {item.description}`.toLowerCase();
    if (searchQuery && !searchTarget.includes(searchQuery.toLowerCase())) return false;
    if (selectedStatus !== 'ALL' && item.status !== selectedStatus) return false;
    if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
    return true;
  });

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !description.trim()) return;

    reportLostItem({
      itemName: itemName.trim(),
      category,
      reportType,
      photoData: photoData || undefined,
      rideRoute: rideRoute.trim() || undefined,
      dateLost,
      description: description.trim(),
      rewardOffered: rewardOffered.trim() || undefined,
      contactPhone: contactPhone.trim()
    });

    try {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    } catch {
      // ignore
    }

    setIsReportModalOpen(false);
    setItemName('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-emerald-900 rounded-xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1>Lost and found</h1>
          <p className="text-sm mt-2">Report an item using the vehicle number so the driver can identify the ride.</p>
        </div>

        <button
          onClick={() => setIsReportModalOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-900 text-xs font-extrabold shadow-md transition-all flex items-center gap-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Report Left Item
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search lost items, vehicle number (e.g. UP-65), or driver name..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <select
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
            className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700"
          >
            <option value="ALL">All Status</option>
            <option value="OPEN">🔴 Open / Searching</option>
            <option value="RESOLVED">🟢 Recovered / Resolved</option>
          </select>

          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700"
          >
            <option value="ALL">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Documents/ID">Documents / ID Cards</option>
            <option value="Bag/Luggage">Bags / Luggage</option>
            <option value="Keys/Wallet">Keys / Wallets</option>
            <option value="Clothing">Clothing</option>
          </select>
        </div>
      </div>

      {/* Lost Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredItems.map(item => {
          // Look up driver if vehicleNumber matched
          const matchedDriver = drivers.find(
            d => item.vehicleNumber && d.vehicleNumber.toLowerCase() === item.vehicleNumber.toLowerCase()
          );

          // WhatsApp link to matched driver
          const driverWaLink = matchedDriver
            ? `https://wa.me/${matchedDriver.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                `Namaste ${matchedDriver.name} bhaiya, I am a student from UniRide. Did you find my ${item.itemName} in your vehicle ${item.vehicleNumber}?`
              )}`
            : null;

          return (
            <div
              key={item.id}
              className={`bg-white rounded-xl border p-5 transition-all shadow-xs flex flex-col justify-between ${
                item.status === 'OPEN' ? 'border-amber-200 hover:border-amber-300' : 'border-slate-200 opacity-80'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                    {item.category}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                      item.status === 'OPEN'
                        ? 'bg-rose-100 text-rose-800 border-rose-300'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    }`}
                  >
                    ● {item.status === 'OPEN' ? 'Active Search' : 'Recovered & Resolved'}
                  </span>
                </div>

                <h3 className="font-extrabold text-slate-900 text-base">{item.itemName}</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  {item.description}
                </p>

                {/* Vehicle & Date metadata */}
                <div className="grid grid-cols-2 gap-2 my-3 text-[11px] text-slate-600">
                  
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">{item.reportType === "FOUND" ? "Date Found:" : "Date Lost:"}</span>
                    <span>{item.dateLost}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Reporter Contact:</span>
                    <span className="font-semibold text-slate-800">{item.contactName}</span>
                  </div>
                </div>

                {item.rewardOffered && (
                  <div className="bg-amber-50 text-amber-900 text-xs px-2.5 py-1 rounded-lg border border-amber-200 font-bold flex items-center gap-1.5">
                    
                    Reward: {item.rewardOffered}
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => toggleLostItemStatus(item.id)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-colors ${
                    item.status === 'OPEN'
                      ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-300'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {item.status === 'OPEN' ? 'Mark as Recovered' : 'Re-open Search'}
                </button>

                <div className="flex items-center gap-1.5">
                  {driverWaLink && (
                    <a
                      href={driverWaLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp Driver</span>
                    </a>
                  )}

                  <a
                    href={`tel:${item.contactPhone}`}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call Reporter</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Report Modal */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-emerald-900 p-5 text-white relative">
              <button
                onClick={() => setIsReportModalOpen(false)}
                className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 p-1.5 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
              <h3 className="text-xl font-bold">Report Lost or Found Item</h3>
              <p className="text-xs text-blue-100">
                Post any lost or found item on campus so students and drivers can help return it.
              </p>
            </div>

            <form onSubmit={handleCreateReport} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Item Name & Model
                </label>
                <input
                  type="text"
                  value={itemName}
                  onChange={e => setItemName(e.target.value)}
                  placeholder="e.g. boAt Rockerz 450 Black Headphones"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as any)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Documents/ID">Documents / ID Cards</option>
                    <option value="Bag/Luggage">Bags / Luggage</option>
                    <option value="Keys/Wallet">Keys / Wallets</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Report Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setReportType("LOST")}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        reportType === "LOST"
                          ? "bg-rose-50 border-rose-500 text-rose-800"
                          : "bg-white border-slate-300 text-slate-600"
                      }`}
                    >
                      Lost Item
                    </button>
                    <button
                      type="button"
                      onClick={() => setReportType("FOUND")}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        reportType === "FOUND"
                          ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                          : "bg-white border-slate-300 text-slate-600"
                      }`}
                    >
                      Found Item
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {reportType === "FOUND" ? "Date Found" : "Date Lost"}
                </label>
                <input
                  type="date"
                  value={dateLost}
                  onChange={e => setDateLost(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Add Photo (Optional)
                </label>
                <label className="flex items-center justify-center gap-2 w-full px-3 py-2 border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl cursor-pointer bg-slate-50 text-xs font-semibold text-slate-700">
                  <Upload className="w-4 h-4 text-emerald-600" />
                  <span>{photoData ? "Photo attached (click to change)" : "Upload item photo (Max 3MB)"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > 3 * 1024 * 1024) {
                        alert("Photo must be under 3 MB.");
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () => setPhotoData(String(reader.result || ""));
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                {photoData && (
                  <img src={photoData} alt="Preview" className="mt-2 h-24 w-24 object-cover rounded-xl border border-slate-200" />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description & Identifying Marks
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="e.g. Left on the rear left corner cushion in a navy blue zip pouch. Small sticker on back."
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Reward Offered (Optional)
                  </label>
                  <input
                    type="text"
                    value={rewardOffered}
                    onChange={e => setRewardOffered(e.target.value)}
                    placeholder="e.g. ₹200 treat"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Phone Number
                  </label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={e => setContactPhone(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs"
                >
                  Publish Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
