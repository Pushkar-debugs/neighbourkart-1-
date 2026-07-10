import React, { useState } from 'react';
import { 
  UserCheck, 
  ShieldCheck, 
  Award, 
  Coins, 
  MapPin, 
  Gift, 
  CheckCircle2, 
  ListOrdered,
  PlusCircle,
  Clock,
  LogOut
} from 'lucide-react';
import { User, RewardTransaction } from '../../types';

interface ProfileAndTrustProps {
  user: User;
  rewardsHistory: RewardTransaction[];
  onRedeemCoupon: (pointsNeeded: number, couponCode: string) => void;
  onSignOut?: () => void;
}

export default function ProfileAndTrust({
  user,
  rewardsHistory,
  onRedeemCoupon,
  onSignOut,
}: ProfileAndTrustProps) {
  const [redeemedCode, setRedeemedCode] = useState('');
  const [fromEmail, setFromEmail] = useState('srb2904@gmail.com');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [emailSubject, setEmailSubject] = useState('Hello from NeighbourKart');
  const [emailMessage, setEmailMessage] = useState('Hi neighbor, I wanted to connect regarding a community listing.');
  const [isSending, setIsSending] = useState(false);
  const [sendResult, setSendResult] = useState<string | null>(null);
  
  const coupons = [
    { code: 'SUNCITY100', text: '₹100 Off any Suncity cleaning service', points: 150 },
    { code: 'DRILLFREE', text: '1-Day Free Rental of any high-tier Drill', points: 100 },
    { code: 'COFFEE50', text: '₹50 Off at Sector 56 Corner Coffee shop', points: 80 }
  ];

  const handleRedeem = (points: number, code: string) => {
    if (user.rewardPoints < points) {
      alert('Insufficient reward points! List more items or complete returns to earn points.');
      return;
    }
    onRedeemCoupon(points, code);
    setRedeemedCode(code);
    setTimeout(() => setRedeemedCode(''), 4000);
  };

  const verificationSteps = [
    { name: 'Mobile OTP Verification', done: true },
    { name: 'Apartment Society Directory Sync', done: true },
    { name: 'Aadhaar / Address Proof Upload', done: true },
    { name: 'Lobby Face Recognition Scan', done: false }
  ];

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-8">
      {/* Top Banner Profile card */}
      <section className="bg-white rounded-20px p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
          <div className="relative">
            <img src={user.avatar} alt={user.name} className="h-20 w-20 rounded-full object-cover ring-4 ring-primary/20" />
            <span className="absolute bottom-0 right-0 bg-emerald-500 rounded-full p-1.5 border-2 border-white">
              <UserCheck className="h-3.5 w-3.5 text-white" />
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2.5 justify-center md:justify-start">
              <h2 className="font-display font-bold text-xl text-slate-800">{user.name}</h2>
              {onSignOut && (
                <button
                  onClick={onSignOut}
                  className="p-1 text-slate-400 hover:text-red-500 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  title="Sign Out Session"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="flex items-center justify-center md:justify-start gap-1 text-slate-500 text-xs mt-1">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              <span>{user.society}</span>
            </div>
            <span className="text-[10px] text-slate-400 font-semibold block mt-1">Member since {user.joinedDate}</span>
          </div>
        </div>

        {/* Dynamic statistics */}
        <div className="flex flex-wrap gap-4 justify-center md:justify-end">
          <div className="text-center bg-blue-50/50 p-4 rounded-xl border border-blue-100 min-w-28">
            <Coins className="h-5 w-5 text-amber-500 mx-auto fill-amber-500 mb-1" />
            <span className="text-sm font-black text-slate-800 block">{user.rewardPoints}</span>
            <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Reward Points</span>
          </div>

          <div className="text-center bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 min-w-28">
            <ShieldCheck className="h-5 w-5 text-emerald-500 mx-auto fill-emerald-500 mb-1" />
            <span className="text-sm font-black text-slate-800 block">{user.trustScore}%</span>
            <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Trust Rating</span>
          </div>

          {onSignOut && (
            <button
              onClick={onSignOut}
              className="text-center bg-red-50/50 hover:bg-red-50/80 p-4 rounded-xl border border-red-100 min-w-28 transition-colors cursor-pointer group text-red-600 font-sans"
            >
              <LogOut className="h-5 w-5 text-red-500 mx-auto mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-black block">Logout</span>
              <span className="text-[9px] text-red-400 uppercase font-bold tracking-wider">End Session</span>
            </button>
          )}
        </div>
      </section>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Verification Checkpoint & Badge Showcase */}
        <div className="lg:col-span-7 space-y-6">
          {/* Identity Verification Steps */}
          <div className="bg-white p-6 rounded-20px border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <h3 className="font-display font-bold text-sm text-slate-800">Identity Badge Progress</h3>
            </div>
            <p className="text-xs text-slate-500">
              Complete these steps to reach 100% address validation. Verified badges unlock higher borrow-deposit multipliers!
            </p>

            <div className="space-y-2.5">
              {verificationSteps.map((step, idx) => (
                <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                  <span className="font-medium text-slate-700">{step.name}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    step.done ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-500'
                  }`}>
                    {step.done ? 'Completed' : 'Pending Lobby Scan'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Achievement Badges list */}
          <div className="bg-white p-6 rounded-20px border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" />
              <h3 className="font-display font-bold text-sm text-slate-800">Earned Community Badges</h3>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {user.badges.map((badge, i) => (
                <div key={i} className="flex items-center gap-2.5 p-3 bg-blue-50/40 rounded-xl border border-blue-100/50">
                  <Award className="h-6 w-6 text-amber-500" />
                  <span className="text-xs font-semibold text-slate-800">{badge}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reward Redemption Panel & Transaction logs */}
        <div className="lg:col-span-5 space-y-6">
          {/* Send Email Panel */}
          <div className="bg-white p-6 rounded-20px border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-amber-500" />
              <h3 className="font-display font-bold text-sm text-slate-800">Send Email to a Neighbor</h3>
            </div>
            <p className="text-xs text-slate-500">
              Use your profile to message another neighbor directly by email. Enter the recipient address and send it from your own email.
            </p>

            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-bold uppercase">Your Email</label>
                  <input
                    type="email"
                    value={fromEmail}
                    onChange={(e) => setFromEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-bold uppercase">Recipient Email</label>
                  <input
                    type="email"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-bold uppercase">Subject</label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-bold uppercase">Message</label>
                <textarea
                  rows={4}
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>
              {sendResult && (
                <div className="rounded-xl p-3 text-[11px] text-slate-700 bg-slate-50 border border-slate-200">
                  {sendResult}
                </div>
              )}
              <button
                type="button"
                onClick={async () => {
                  setIsSending(true);
                  setSendResult(null);
                  try {
                    const response = await fetch('/api/send-email', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                      },
                      body: JSON.stringify({
                        fromEmail,
                        toEmail: recipientEmail,
                        subject: emailSubject,
                        message: emailMessage,
                      }),
                    });

                    const payload = await response.json();
                    if (!response.ok) {
                      throw new Error(payload.error || payload.message || 'Unable to send email.');
                    }
                    setSendResult(payload.message || 'Email sent successfully.');
                  } catch (err: any) {
                    setSendResult(err.message || 'Unable to send email.');
                  } finally {
                    setIsSending(false);
                  }
                }}
                disabled={isSending || !recipientEmail || !emailSubject || !emailMessage}
                className={`w-full py-2 rounded-xl text-xs font-bold transition-all ${isSending ? 'bg-slate-300 text-slate-600 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-500'}`}
              >
                {isSending ? 'Sending...' : 'Send Email'}
              </button>
            </div>
          </div>

          {/* Reward Point Store */}
          <div className="bg-white p-6 rounded-20px border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-amber-500" />
              <h3 className="font-display font-bold text-sm text-slate-800">Redeem Points Store</h3>
            </div>

            <p className="text-xs text-slate-500">
              Exchange your points for exclusive local discounts and free community vouchers!
            </p>

            {redeemedCode && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] text-emerald-800 font-semibold text-center animate-bounce">
                🎉 Redeemed successfully! Use coupon: <strong>{redeemedCode}</strong>
              </div>
            )}

            <div className="space-y-3">
              {coupons.map((coupon) => {
                const canAfford = user.rewardPoints >= coupon.points;
                return (
                  <div key={coupon.code} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 gap-2">
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-slate-800 block truncate">{coupon.text}</span>
                      <span className="text-[10px] text-amber-600 font-bold block mt-0.5">{coupon.points} Points</span>
                    </div>
                    <button
                      onClick={() => handleRedeem(coupon.points, coupon.code)}
                      disabled={!canAfford}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all shrink-0 ${
                        canAfford 
                          ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm' 
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Redeem
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reward logs history list */}
          <div className="bg-white p-6 rounded-20px border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <ListOrdered className="h-5 w-5 text-primary" />
              <h3 className="font-display font-bold text-sm text-slate-800">Wallet Logs History</h3>
            </div>

            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {rewardsHistory.map((tx) => (
                <div key={tx.id} className="flex justify-between items-center p-2.5 border-b border-slate-100 text-xs">
                  <div>
                    <span className="font-bold text-slate-700 block text-xs">{tx.title}</span>
                    <span className="text-[9px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Clock className="h-3 w-3" />
                      <span>{tx.date}</span>
                    </span>
                  </div>
                  <span className={`font-extrabold text-xs whitespace-nowrap ${
                    tx.type === 'credit' ? 'text-emerald-600' : 'text-red-500'
                  }`}>
                    {tx.type === 'credit' ? '+' : '-'}{tx.points} pts
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
