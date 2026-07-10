import React, { useState } from 'react';
import { 
  Wrench, 
  Star, 
  MapPin, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  Calendar,
  X,
  Coins
} from 'lucide-react';
import { ServiceProvider, User } from '../../types';

interface ServicesManagerProps {
  user: User;
  services: ServiceProvider[];
  onBookService: (serviceName: string, providerName: string) => void;
}

export default function ServicesManager({
  user,
  services,
  onBookService,
}: ServicesManagerProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [bookingService, setBookingService] = useState<ServiceProvider | null>(null);
  const [bookingDate, setBookingDate] = useState('2026-07-12');
  const [bookingNotes, setBookingNotes] = useState('');
  const [isBooked, setIsBooked] = useState(false);

  const categories = ['All', 'Cook', 'Tutor', 'Cleaner', 'Electrician', 'Gardener'];

  const filteredServices = services.filter(s => 
    selectedCategory === 'All' || s.category === selectedCategory
  );

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingService) return;

    onBookService(bookingService.title, bookingService.providerName);
    setIsBooked(true);
    setTimeout(() => {
      setIsBooked(false);
      setBookingService(null);
      setBookingNotes('');
    }, 2500);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-slate-800 flex items-center gap-2">
            <Wrench className="h-6 w-6 text-primary" />
            <span>Local Neighborhood Services</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Book trusted cook, math/physics tutors, electricians, plumbers and cleaners directly with zero middleman commission rates.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap transition-all ${
                selectedCategory === cat 
                  ? 'bg-slate-800 text-white shadow-sm' 
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map((service) => (
          <div 
            key={service.id} 
            className="bg-white rounded-20px p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4 group"
          >
            {/* Top portion profile */}
            <div className="flex gap-3">
              <img src={service.providerAvatar} alt={service.providerName} className="h-12 w-12 rounded-xl object-cover shrink-0" />
              <div className="space-y-1">
                <span className="text-[10px] bg-blue-50 text-primary border border-blue-100 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                  {service.category}
                </span>
                <h4 className="font-semibold text-slate-800 text-sm group-hover:text-primary transition-colors">{service.title}</h4>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-700">{service.providerName}</span>
                  {service.isVerified && (
                    <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                      <ShieldCheck className="h-3 w-3 fill-emerald-500 text-white" />
                      <span>Verified</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Price Rate bar */}
            <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between text-xs text-slate-700 font-medium">
              <span>Charges Rate:</span>
              <strong className="text-slate-800">{service.rate}</strong>
            </div>

            {/* Description */}
            <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
              {service.description}
            </p>

            {/* Rating and distance stats */}
            <div className="flex justify-between items-center text-xs text-slate-400">
              <div className="flex items-center gap-1 text-amber-500 font-bold">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>{service.rating} ({service.reviewsCount} reviews)</span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-red-400" />
                <span>{service.distanceKm} km ({service.society})</span>
              </div>
            </div>

            {/* Book CTA */}
            <button
              onClick={() => setBookingService(service)}
              className="w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Book Appointment</span>
            </button>
          </div>
        ))}
      </div>

      {/* BOOK APPOINTMENT MODAL */}
      {bookingService && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-20px max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-display font-bold text-base text-slate-800">Book {bookingService.providerName}</h3>
              <button onClick={() => setBookingService(null)} className="p-1.5 hover:bg-slate-100 rounded-full text-slate-500 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body Form */}
            <form onSubmit={handleConfirmBooking} className="p-6 space-y-4">
              {isBooked ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2 animate-bounce">
                  <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
                  <h4 className="font-semibold text-emerald-800">Service Booked Successfully!</h4>
                  <p className="text-xs text-slate-500">
                    A chat request has been initiated with {bookingService.providerName} to verify availability slots. Earned <strong>+20 Reward Points</strong>!
                  </p>
                </div>
              ) : (
                <>
                  <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-xs">
                    <span className="text-slate-400 uppercase font-bold text-[9px] tracking-wider">Service Title</span>
                    <h4 className="font-bold text-slate-800">{bookingService.title}</h4>
                    <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-100 font-semibold">
                      <span>Charges:</span>
                      <strong className="text-primary">{bookingService.rate}</strong>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Preferred Date</label>
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Timing Availability</label>
                    <div className="text-[11px] bg-amber-50 text-amber-800 p-2.5 rounded-lg border border-amber-200/50 font-medium flex items-center gap-1">
                      <Clock className="h-4 w-4 shrink-0 text-amber-500" />
                      <span>{bookingService.availability}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Instructions / Notes (Optional)</label>
                    <textarea
                      placeholder="e.g. Please bring deep cleaning chemicals, or specify class 10 mathematics syllabus requirements..."
                      rows={2}
                      value={bookingNotes}
                      onChange={(e) => setBookingNotes(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-primary hover:bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Confirm Booking (Free Coordination)</span>
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
