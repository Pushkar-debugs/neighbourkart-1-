import React, { useState } from 'react';
import { 
  Car, 
  PlusCircle, 
  MapPin, 
  Clock, 
  Users, 
  CheckCircle, 
  Coins, 
  Trash2, 
  X,
  UserCheck
} from 'lucide-react';
import { Ride, User as UserType } from '../../types';

interface RidesManagerProps {
  user: UserType;
  rides: Ride[];
  onPostRide: (newRide: Partial<Ride>) => void;
  onJoinRide: (rideId: string) => void;
  onDeleteRide: (rideId: string) => void;
  onUpdateRideStatus: (rideId: string, status: Ride['status']) => void;
}

export default function RidesManager({
  user,
  rides,
  onPostRide,
  onJoinRide,
  onDeleteRide,
  onUpdateRideStatus,
}: RidesManagerProps) {
  const [showPostModal, setShowPostModal] = useState(false);
  
  // Post Form State
  const [formVehicle, setFormVehicle] = useState('');
  const [formFrom, setFormFrom] = useState('');
  const [formTo, setFormTo] = useState('');
  const [formDate, setFormDate] = useState('2026-07-11');
  const [formTime, setFormTime] = useState('08:30 AM');
  const [formSeats, setFormSeats] = useState('3');
  const [formPrice, setFormPrice] = useState('100');
  const [formDescription, setFormDescription] = useState('');

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formFrom || !formTo) return;

    onPostRide({
      vehicleModel: formVehicle || 'Sedan (White)',
      from: formFrom,
      to: formTo,
      date: formDate,
      time: formTime,
      totalSeats: Number(formSeats),
      availableSeats: Number(formSeats),
      pricePerSeat: Number(formPrice),
      description: formDescription || 'Regular office commute. Safe drive.',
      status: 'active',
      joinedUsers: [],
    });

    // Reset Form
    setFormVehicle('');
    setFormFrom('');
    setFormTo('');
    setFormDescription('');
    setShowPostModal(false);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-6">
      {/* Top Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-slate-800 flex items-center gap-2">
            <Car className="h-6 w-6 text-primary" />
            <span>Carpool & Ride Sharing</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Split fuel costs, save carbon emissions, and make office commutes fun with verified neighbors.
          </p>
        </div>

        <button
          onClick={() => setShowPostModal(true)}
          className="px-5 py-2.5 bg-primary hover:bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/10 cursor-pointer flex items-center gap-2 transition-all"
        >
          <PlusCircle className="h-4.5 w-4.5" />
          <span>Publish a Ride Route</span>
        </button>
      </div>

      {/* Ride Shares list Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {rides.map((ride) => {
          const isDriverMe = ride.driverId === user.id;
          const hasJoined = ride.joinedUsers.some(ju => ju.userId === user.id);

          return (
            <div 
              key={ride.id} 
              className="bg-white rounded-20px p-5 border border-slate-200/80 shadow-sm space-y-4 flex flex-col justify-between"
            >
              {/* Heading driver info */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <img src={ride.driverAvatar} alt={ride.driverName} className="h-10 w-10 rounded-full object-cover" />
                  <div>
                    <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-1">
                      <span>{ride.driverName}</span>
                      {isDriverMe && <span className="text-[9px] bg-slate-100 text-slate-600 font-bold px-1.5 py-0.5 rounded">You</span>}
                    </h4>
                    <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                      <UserCheck className="h-3 w-3 fill-emerald-500 text-white" />
                      <span>{ride.driverTrustScore}% Trust Score</span>
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Fuel Split Contribution</span>
                  <span className="text-sm font-extrabold text-slate-800">₹{ride.pricePerSeat} / seat</span>
                </div>
              </div>

              {/* Vehicle spec */}
              <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-600 font-medium">
                Vehicle: <strong>{ride.vehicleModel}</strong>
              </div>

              {/* Route */}
              <div className="space-y-2">
                <div className="flex items-start gap-2 text-xs">
                  <div className="flex flex-col items-center mt-1">
                    <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                    <div className="h-6 w-[2px] bg-slate-200"></div>
                    <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                  </div>
                  <div className="space-y-1.5">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block leading-none uppercase">From</span>
                      <span className="font-semibold text-slate-700">{ride.from}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block leading-none uppercase">To</span>
                      <span className="font-semibold text-slate-700">{ride.to}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Time stats */}
              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2 text-slate-600 font-medium">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>{ride.date} • {ride.time}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 font-medium justify-end">
                  <Users className="h-4 w-4 text-primary" />
                  <span>{ride.availableSeats} of {ride.totalSeats} Seats Available</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-500 italic">"{ride.description}"</p>

              {/* CTA */}
              <div className="pt-2 border-t border-slate-100">
                {isDriverMe ? (
                  <div className="space-y-3">
                    <div className="text-center text-xs text-slate-400 italic">This is your posted ride route.</div>
                    {ride.status === 'active' && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => onUpdateRideStatus(ride.id, 'completed')}
                          className="py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl transition-all"
                        >
                          Complete Ride
                        </button>
                        <button
                          onClick={() => onUpdateRideStatus(ride.id, 'cancelled')}
                          className="py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl transition-all"
                        >
                          Cancel Ride
                        </button>
                      </div>
                    )}
                    <button
                      onClick={() => onDeleteRide(ride.id)}
                      className="w-full py-2 bg-red-500 hover:bg-red-600 text-white font-bold text-xs rounded-xl transition-all"
                    >
                      Delete Ride
                    </button>
                  </div>
                ) : hasJoined ? (
                  <button className="w-full py-2 bg-slate-100 text-slate-400 font-bold text-xs rounded-xl cursor-not-allowed" disabled>
                    Ride Full
                  </button>
                ) : (
                  <button
                    onClick={() => onJoinRide(ride.id)}
                    className="w-full py-2 bg-primary hover:bg-blue-600 text-white font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer"
                  >
                    Request to Join (Split Fuel)
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* POST ROUTE MODAL */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-20px max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            {/* Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-display font-bold text-base text-slate-800">Publish a Commute Route</h3>
              <button onClick={() => setShowPostModal(false)} className="p-1.5 hover:bg-slate-100 rounded-full text-slate-500 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handlePostSubmit} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Vehicle Model & Color</label>
                <input
                  type="text"
                  placeholder="e.g. Honda City (Grey), Maruti Swift"
                  value={formVehicle}
                  onChange={(e) => setFormVehicle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">From (Suncity Heights/Sector)</label>
                  <input
                    type="text"
                    placeholder="e.g. Suncity Heights Gate 2"
                    value={formFrom}
                    onChange={(e) => setFormFrom(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Destination To</label>
                  <input
                    type="text"
                    placeholder="e.g. Cyber City Tower B"
                    value={formTo}
                    onChange={(e) => setFormTo(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Date</label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Time</label>
                  <input
                    type="text"
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Available Seats</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={formSeats}
                    onChange={(e) => setFormSeats(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Fuel Contribution (₹ / seat)</label>
                  <input
                    type="number"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Driver Guidelines / Comments</label>
                <textarea
                  placeholder="e.g. Weekly routine, will wait near Block A lobby at 08:25 AM. Strictly non-smoking, light music."
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-primary hover:bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer text-center"
              >
                Publish Ride Commute Route
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
