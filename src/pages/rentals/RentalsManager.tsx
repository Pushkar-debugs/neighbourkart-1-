import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  User, 
  CheckCircle, 
  QrCode, 
  ArrowLeftRight, 
  Play, 
  CheckCircle2, 
  AlertCircle,
  Coins
} from 'lucide-react';
import { RentalRequest, User as UserType } from '../../types';

interface RentalsManagerProps {
  user: UserType;
  rentals: RentalRequest[];
  onApproveRental: (id: string) => void;
  onRejectRental: (id: string) => void;
  onUpdateRentalStatus: (id: string, status: RentalRequest['status']) => void;
}

export default function RentalsManager({
  user,
  rentals,
  onApproveRental,
  onRejectRental,
  onUpdateRentalStatus,
}: RentalsManagerProps) {
  const [activeTab, setActiveTab] = useState<'borrowing' | 'lending'>('borrowing');
  const [qrModalRental, setQrModalRental] = useState<RentalRequest | null>(null);

  // Filter rentals
  const borrowing = rentals.filter(r => r.renterId === user.id);
  const lending = rentals.filter(r => r.ownerId === user.id);

  const getStatusStyle = (status: RentalRequest['status']) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'approved': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'active': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'completed': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'returned': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-2xl text-slate-800 flex items-center gap-2">
            <Calendar className="h-6 w-6 text-primary" />
            <span>Rentals & Borrow Management</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Track tools, gadgets, books, and sports equipment you have borrowed from or lent to neighbors.
          </p>
        </div>

        {/* Toggle between borrowing and lending */}
        <div className="bg-slate-200/60 p-1 rounded-xl flex items-center gap-1 border border-slate-300/40">
          <button
            onClick={() => setActiveTab('borrowing')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'borrowing' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            I am Borrowing ({borrowing.length})
          </button>
          <button
            onClick={() => setActiveTab('lending')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'lending' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            I am Lending ({lending.length})
          </button>
        </div>
      </div>

      {/* Render Lists */}
      {activeTab === 'borrowing' ? (
        <div className="space-y-4">
          {borrowing.length === 0 ? (
            <div className="bg-white rounded-20px p-12 text-center border border-slate-200/80 shadow-sm max-w-sm mx-auto">
              <ArrowLeftRight className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <h4 className="font-semibold text-slate-800">No active borrow actions</h4>
              <p className="text-xs text-slate-400 mt-1">
                Explore the marketplace and select any tools or classic console lists to book an active rental slot.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {borrowing.map((r) => (
                <div key={r.id} className="bg-white rounded-20px border border-slate-200 p-5 shadow-sm space-y-4 flex flex-col justify-between">
                  {/* Top segment */}
                  <div className="flex gap-4">
                    <img src={r.listingImage} alt={r.listingTitle} className="h-20 w-20 rounded-xl object-cover shrink-0" />
                    <div className="space-y-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getStatusStyle(r.status)}`}>
                        {r.status}
                      </span>
                      <h4 className="font-semibold text-slate-800 text-sm">{r.listingTitle}</h4>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{r.startDate} to {r.endDate}</span>
                      </div>
                    </div>
                  </div>

                  {/* Pricing segment */}
                  <div className="p-3 bg-slate-50 rounded-xl flex justify-between text-xs font-medium text-slate-700">
                    <span>Rent Paid: ₹{r.totalPrice || 'Free (Borrow)'}</span>
                    <span>Deposit: ₹{r.deposit}</span>
                  </div>

                  {/* Action states */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    {r.status === 'pending' && (
                      <span className="text-[11px] text-amber-700 flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>Awaiting owner approval...</span>
                      </span>
                    )}

                    {r.status === 'approved' && (
                      <button
                        onClick={() => onUpdateRentalStatus(r.id, 'active')}
                        className="w-full py-2 bg-primary hover:bg-blue-600 text-white font-bold text-xs rounded-xl cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Play className="h-3.5 w-3.5" />
                        <span>Pick up from Security desk & Begin</span>
                      </button>
                    )}

                    {r.status === 'active' && (
                      <button
                        onClick={() => setQrModalRental(r)}
                        className="w-full py-2 bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 font-bold text-xs rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <QrCode className="h-4 w-4" />
                        <span>Generate Return Handoff QR Code</span>
                      </button>
                    )}

                    {(r.status === 'completed' || r.status === 'returned') && (
                      <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Item returned safely!</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {lending.length === 0 ? (
            <div className="bg-white rounded-20px p-12 text-center border border-slate-200/80 shadow-sm max-w-sm mx-auto">
              <ArrowLeftRight className="h-10 w-10 text-slate-300 mx-auto mb-3 animate-pulse" />
              <h4 className="font-semibold text-slate-800">No active lends</h4>
              <p className="text-xs text-slate-400 mt-1">
                List your spare drills, board games, or clothes in the local market to receive lend requests from verified neighbors.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {lending.map((r) => (
                <div key={r.id} className="bg-white rounded-20px border border-slate-200 p-5 shadow-sm space-y-4 flex flex-col justify-between">
                  {/* Top details */}
                  <div className="flex gap-4">
                    <img src={r.listingImage} alt={r.listingTitle} className="h-20 w-20 rounded-xl object-cover shrink-0" />
                    <div className="space-y-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getStatusStyle(r.status)}`}>
                        {r.status}
                      </span>
                      <h4 className="font-semibold text-slate-800 text-sm">{r.listingTitle}</h4>
                      <div className="flex items-center gap-1.5 text-xs text-slate-700 font-medium">
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        <span>Renter: <strong>{r.renterName}</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{r.startDate} to {r.endDate}</span>
                      </div>
                    </div>
                  </div>

                  {/* Pricing segment */}
                  <div className="p-3 bg-slate-50 rounded-xl flex justify-between text-xs font-medium text-slate-700">
                    <span>Rent Earnings: ₹{r.totalPrice || 'Free (Borrow)'}</span>
                    <span>Deposit: ₹{r.deposit}</span>
                  </div>

                  {/* Landlord validation actions */}
                  <div className="pt-2 border-t border-slate-100">
                    {r.status === 'pending' && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => onApproveRental(r.id)}
                          className="py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl cursor-pointer"
                        >
                          Approve Request
                        </button>
                        <button
                          onClick={() => onRejectRental(r.id)}
                          className="py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    )}

                    {r.status === 'approved' && (
                      <span className="text-[11px] text-blue-700 font-semibold flex items-center gap-1">
                        <CheckCircle className="h-4 w-4" />
                        <span>Approved! Waiting for {r.renterName} to pick up.</span>
                      </span>
                    )}

                    {r.status === 'active' && (
                      <button
                        onClick={() => onUpdateRentalStatus(r.id, 'returned')}
                        className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Confirm Safe Return & Unlock Deposit</span>
                      </button>
                    )}

                    {(r.status === 'completed' || r.status === 'returned') && (
                      <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Lending cycle fully completed. Earned points + reputation!</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* QR HANDOFF VERIFICATION MODAL */}
      {qrModalRental && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-20px max-w-sm w-full p-6 text-center space-y-4 border border-slate-200 shadow-2xl">
            <h3 className="font-display font-bold text-base text-slate-800">Return Handoff Code</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Have your neighbor {qrModalRental.ownerId === user.id ? 'renter' : 'owner'} scan this QR code at the society desk to verify safe handoff and deposit return.
            </p>

            {/* Custom mock QR code canvas drawing or vector layout */}
            <div className="h-48 w-48 bg-slate-100 rounded-2xl mx-auto flex flex-col items-center justify-center border-2 border-slate-200 border-dashed p-4 gap-2">
              <QrCode className="h-28 w-28 text-slate-700 animate-pulse" />
              <span className="text-[10px] font-mono font-bold text-slate-400 bg-white px-2 py-1 rounded shadow-sm border border-slate-200">
                NK-RENTAL-{qrModalRental.id}
              </span>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200 font-semibold">
              <AlertCircle className="h-4 w-4" />
              <span>Simulating scan: Press button below as Owner</span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => {
                  onUpdateRentalStatus(qrModalRental.id, 'returned');
                  setQrModalRental(null);
                }}
                className="py-2 bg-primary hover:bg-blue-600 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                Simulate Scan (Done)
              </button>
              <button
                onClick={() => setQrModalRental(null)}
                className="py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
