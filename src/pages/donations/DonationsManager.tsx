import React, { useState } from 'react';
import { 
  Heart, 
  Leaf, 
  Coins, 
  Award, 
  Trash2, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  MapPin,
  FlameKindling
} from 'lucide-react';
import { Listing, User } from '../../types';

interface DonationsManagerProps {
  user: User;
  listings: Listing[];
  onDonateSubmit: (newListing: Partial<Listing>) => void;
  donationRequests: any[];
}

export default function DonationsManager({
  user,
  listings,
  onDonateSubmit,
  donationRequests,
}: DonationsManagerProps) {
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Filter listings of type 'donation'
  const communityDonations = listings.filter(item => item.type === 'donation');

  // Calculate environmental stats
  const itemsDonatedCount = communityDonations.filter(item => item.status !== 'active').length + donationRequests.length;
  const co2SavedKg = itemsDonatedCount * 14.5 + 45.2; // base offset + item weight formula
  const pointsEarnedTotal = itemsDonatedCount * 50;

  const handleManualDonate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle) return;

    onDonateSubmit({
      title: formTitle,
      description: formDescription || 'Freshly cleaned, ready for NGO pick-up.',
      category: 'NGO Donations',
      type: 'donation',
      imageUrl: formImageUrl || 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=600',
      status: 'active',
      isNgoCollection: true,
    });

    setFormTitle('');
    setFormDescription('');
    setFormImageUrl('');
    setIsSubmitted(true);
    setTimeout(() => setIsSubmitted(false), 3000);
  };

  const partnerNgos = [
    {
      name: 'Goonj NGO (NCR Hub)',
      mission: 'Dignity of labor & material recycling for rural community building.',
      needs: 'Woolen blankets, school books, backpacks, dry grains, umbrellas.',
      logo: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=120&auto=format&fit=crop&q=80',
    },
    {
      name: 'Robin Hood Army (Sector 56)',
      mission: 'Zero food waste organization channeling excess food to local shelters.',
      needs: 'Untouched party leftover meals, dry ration packets, children sweets.',
      logo: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=120&auto=format&fit=crop&q=80',
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col lg:flex-row gap-6 items-start justify-between">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-2xl text-slate-800 flex items-center gap-2">
            <Heart className="h-6 w-6 text-rose-500 animate-pulse" />
            <span>Donations & NGO Connection</span>
          </h2>
          <p className="text-xs text-slate-500 max-w-xl">
            Give a second life to items you no longer require. Donate directly to verified NGOs or support lower-income helpers in your apartment societies.
          </p>
        </div>

        {/* Eco Badges Summary */}
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 p-4 rounded-20px shadow-sm">
          <Leaf className="h-10 w-10 text-emerald-600 shrink-0" />
          <div>
            <span className="text-[10px] text-emerald-800 font-bold uppercase tracking-wider block leading-none">Sustainable Living</span>
            <span className="text-xl font-black text-emerald-800 mt-1 block tracking-tight">Eco-Warrior Status</span>
            <span className="text-[11px] text-emerald-600 block mt-0.5">Diverted {itemsDonatedCount + 3} items from local landfills.</span>
          </div>
        </div>
      </div>

      {/* Sustainability Metrics & Impact */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-20px border border-slate-200/80 shadow-sm text-center space-y-2">
          <Leaf className="h-8 w-8 text-emerald-500 mx-auto" />
          <h4 className="text-2xl font-bold text-slate-800">{co2SavedKg.toFixed(1)} kg</h4>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">CO₂ Footprint Saved</span>
          <p className="text-[11px] text-slate-500">
            Equivalent to planting <strong>{Math.ceil(co2SavedKg / 22)}</strong> young maple trees for a full year!
          </p>
        </div>

        <div className="bg-white p-5 rounded-20px border border-slate-200/80 shadow-sm text-center space-y-2">
          <Coins className="h-8 w-8 text-amber-500 mx-auto" />
          <h4 className="text-2xl font-bold text-slate-800">+{pointsEarnedTotal + 150}</h4>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Wallet Points Credited</span>
          <p className="text-[11px] text-slate-500">
            Each published donation grants you <strong>50 points</strong> instantly as a community thank you.
          </p>
        </div>

        <div className="bg-white p-5 rounded-20px border border-slate-200/80 shadow-sm text-center space-y-2">
          <Users className="h-8 w-8 text-blue-500 mx-auto" />
          <h4 className="text-2xl font-bold text-slate-800">{itemsDonatedCount + 12} Families</h4>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Local Shelters Aided</span>
          <p className="text-[11px] text-slate-500">
            Lenders and NGOs picked up food and blanket sets from Suncity Heights desk.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* NGO List & Current Requests */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <h3 className="font-display font-semibold text-sm text-slate-700 uppercase tracking-wider">Partner NGOs with Free Society Pickup</h3>
            
            <div className="space-y-4">
              {partnerNgos.map((ngo, i) => (
                <div key={i} className="bg-white p-5 rounded-20px border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-4">
                  <img src={ngo.logo} alt={ngo.name} className="h-16 w-16 rounded-xl object-cover shrink-0 bg-slate-100" />
                  <div className="space-y-2">
                    <h4 className="font-semibold text-slate-800 text-sm">{ngo.name}</h4>
                    <p className="text-xs text-slate-500">{ngo.mission}</p>
                    <div className="p-2.5 bg-rose-50/50 rounded-xl border border-rose-100 text-[11px] text-rose-800">
                      <strong>Current Requirements:</strong> {ngo.needs}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Donations on Board */}
          <div className="space-y-3">
            <h3 className="font-display font-semibold text-sm text-slate-700 uppercase tracking-wider">Active Donation Board</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {communityDonations.map((item) => (
                <div key={item.id} className="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm flex flex-col justify-between">
                  <img src={item.imageUrl} alt={item.title} className="h-32 w-full object-cover" />
                  <div className="p-4 space-y-2">
                    <h4 className="font-semibold text-slate-800 text-xs line-clamp-1">{item.title}</h4>
                    <p className="text-[11px] text-slate-500 line-clamp-2">{item.description}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-100">
                      <span>By: {item.ownerName}</span>
                      <span className="font-bold text-emerald-600">{item.status === 'active' ? 'Available' : 'Claimed'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Publish Donation Box */}
        <div className="lg:col-span-5 bg-white p-6 rounded-20px border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-rose-500" />
            <h3 className="font-display font-bold text-sm text-slate-800">Donation Drop-off Request</h3>
          </div>

          <p className="text-[11px] text-slate-400">
            Publish an item you want to donate. Verified NGO riders or neighborhood helpers can coordinate collection at our community desk.
          </p>

          {isSubmitted && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] text-emerald-800 font-medium flex items-center gap-1.5 animate-bounce">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Donation published! Points +50 credited shortly!</span>
            </div>
          )}

          <form onSubmit={handleManualDonate} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">What are you donating?</label>
              <input
                type="text"
                placeholder="e.g. 5 Warm Jackets, NCERT Class 10 Books..."
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">State & Sanitization guidelines</label>
              <textarea
                placeholder="e.g. Cleaned, fully washed, packed in cardboard box. Ready for security pickup."
                rows={3}
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Photo URL (Optional)</label>
              <input
                type="text"
                placeholder="Paste photo link or leave blank"
                value={formImageUrl}
                onChange={(e) => setFormImageUrl(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-500/10 cursor-pointer transition-all flex items-center justify-center gap-2"
            >
              <span>Publish Free Donation</span>
              <Award className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
