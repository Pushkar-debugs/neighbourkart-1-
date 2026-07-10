import React, { useState } from 'react';
import { 
  PlusCircle, 
  MapPin, 
  ShieldCheck, 
  Sparkles, 
  Heart, 
  Eye, 
  MessageSquare, 
  Calendar,
  X,
  Zap,
  Coins,
  AlertCircle,
  Trash2
} from 'lucide-react';
import { Listing, ListingType, User } from '../../types';

interface MarketplaceFeedProps {
  user: User;
  listings: Listing[];
  onAddListing: (newListing: Partial<Listing>) => void;
  onBookRental: (rentalRequest: any) => void;
  onClaimDonation: (donationRequest: any) => void;
  onStartChat: (listing: Listing) => void;
  onDeleteListing: (listingId: string) => void;
  onUpdateListingStatus: (listingId: string, status: Listing['status']) => void;
  searchTerm: string;
  setSearchTerm: (val: string) => void;
}

const CATEGORIES = [
  'All',
  'Tools & Utilities',
  'Electronics & Gadgets',
  'Home & Kitchen',
  'Books & Media',
  'Fitness & Sports',
  'NGO Donations'
];

export default function MarketplaceFeed({
  user,
  listings,
  onAddListing,
  onBookRental,
  onClaimDonation,
  onStartChat,
  onDeleteListing,
  onUpdateListingStatus,
  searchTerm,
  setSearchTerm,
}: MarketplaceFeedProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [radiusKm, setRadiusKm] = useState<number>(3);
  
  // Modals state
  const [detailItem, setDetailItem] = useState<Listing | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Create Form State
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState('Tools & Utilities');
  const [formType, setFormType] = useState<ListingType>('rent');
  const [formPrice, setFormPrice] = useState('');
  const [formDeposit, setFormDeposit] = useState('');
  const [formExchangeFor, setFormExchangeFor] = useState('');
  const [formOriginalValue, setFormOriginalValue] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  
  // AI assist state
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiTip, setAiTip] = useState('');

  // Rental selection state
  const [rentalDays, setRentalDays] = useState(2);

  // Trigger AI Auto-Fill via Server endpoint
  const handleAiAutoFill = async () => {
    if (!formTitle) {
      alert('Please enter a brief item title first (e.g., "lawn mower" or "scooter")');
      return;
    }
    setIsAiGenerating(true);
    setAiTip('');
    try {
      const res = await fetch('/api/ai/generate-details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemTitle: formTitle, itemType: formType })
      });
      const data = await res.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      setFormTitle(data.title || formTitle);
      setFormDescription(data.description || '');
      setFormCategory(data.category || 'Tools & Utilities');
      if (formType === 'sell') {
        setFormPrice(String(data.suggestedPrice || 500));
      } else if (formType === 'rent') {
        setFormPrice(String(data.suggestedRentalDaily || 80));
        setFormDeposit(String(data.suggestedDeposit || 300));
      } else if (formType === 'borrow' || formType === 'exchange') {
        setFormOriginalValue(String(data.suggestedPrice || 1000));
        if (formType === 'exchange') {
          setFormExchangeFor('Fiction Novels or Similar items');
        }
      }
      
      // Auto assign suitable image based on category if empty
      if (!formImageUrl) {
        if (formCategory.toLowerCase().includes('tool')) {
          setFormImageUrl('https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600');
        } else if (formCategory.toLowerCase().includes('electr') || formCategory.toLowerCase().includes('gadg')) {
          setFormImageUrl('https://images.unsplash.com/photo-1531525645387-7f14be1bdbbd?w=600');
        } else if (formCategory.toLowerCase().includes('book')) {
          setFormImageUrl('https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600');
        } else if (formCategory.toLowerCase().includes('fit') || formCategory.toLowerCase().includes('sport')) {
          setFormImageUrl('https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=600');
        } else if (formCategory.toLowerCase().includes('ngo') || formCategory.toLowerCase().includes('donat')) {
          setFormImageUrl('https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=600');
        } else {
          setFormImageUrl('https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=600');
        }
      }
      
      setAiTip(data.isMock ? 'Simulated AI Prediction. Connect your GEMINI_API_KEY for actual predictions!' : 'AI details generated successfully using Gemini 3.5!');
    } catch (err: any) {
      console.error(err);
      alert('AI Generation failed. Standard templates have been loaded instead.');
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle) return;

    let defaultImg = formImageUrl;
    if (!defaultImg) {
      defaultImg = 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600';
    }

    onAddListing({
      title: formTitle,
      description: formDescription || 'No description provided.',
      category: formCategory,
      type: formType,
      price: formPrice ? Number(formPrice) : undefined,
      deposit: formDeposit ? Number(formDeposit) : undefined,
      exchangeFor: formExchangeFor || undefined,
      originalValue: formOriginalValue ? Number(formOriginalValue) : undefined,
      imageUrl: defaultImg,
      status: 'active',
      isNgoCollection: formType === 'donation',
    });

    // Reset Form
    setFormTitle('');
    setFormDescription('');
    setFormPrice('');
    setFormDeposit('');
    setFormExchangeFor('');
    setFormOriginalValue('');
    setFormImageUrl('');
    setShowCreateModal(false);
  };

  // Filter listings
  const filteredListings = listings.filter(item => {
    // 1. Search term
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchTerm.toLowerCase());
    // 2. Category
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    // 3. Type
    const matchesType = selectedType === 'All' || 
                        (selectedType === 'Buy/Sell' && item.type === 'sell') ||
                        (selectedType === 'Rent' && item.type === 'rent') ||
                        (selectedType === 'Borrow' && item.type === 'borrow') ||
                        (selectedType === 'Exchange' && item.type === 'exchange') ||
                        (selectedType === 'Donations' && item.type === 'donation');
    // 4. Distance
    const matchesDistance = item.distanceKm <= radiusKm;
    
    return matchesSearch && matchesCategory && matchesType && matchesDistance && item.status === 'active';
  });

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
      {/* Search and Hyperlocal Slider bar */}
      <div className="px-6 py-4 bg-white border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Type filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
          {['All', 'Buy/Sell', 'Rent', 'Borrow', 'Exchange', 'Donations'].map((t) => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap transition-all ${
                selectedType === t 
                  ? 'bg-primary text-white shadow-sm' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Hyperlocal Radius Slider */}
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/80 px-4 py-2 rounded-2xl">
          <MapPin className="h-4 w-4 text-primary shrink-0" />
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Search Radius</span>
            <div className="flex items-center gap-2">
              <input 
                type="range" 
                min="0.5" 
                max="5" 
                step="0.5"
                value={radiusKm} 
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                className="w-24 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <span className="text-xs font-bold text-slate-700 whitespace-nowrap">{radiusKm} km radius</span>
            </div>
          </div>
        </div>

        {/* Add Listing trigger button */}
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-primary hover:bg-blue-600 text-white font-semibold rounded-xl text-xs shadow-md shadow-blue-500/10 cursor-pointer transition-all shrink-0"
        >
          <PlusCircle className="h-4.5 w-4.5" />
          <span>List Spare Item</span>
        </button>
      </div>

      {/* Category Chips Container */}
      <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2 overflow-x-auto">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-slate-800 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Listings Grid */}
      <div className="flex-1 overflow-y-auto p-6">
        {filteredListings.length === 0 ? (
          <div className="text-center py-20 max-w-sm mx-auto">
            <AlertCircle className="h-10 w-10 text-slate-400 mx-auto mb-3" />
            <h3 className="font-semibold text-slate-800">No active items found</h3>
            <p className="text-xs text-slate-500 mt-1">
              Try broadening your search radius, selecting a different category, or listing a spare item to kick off community exchange!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map(item => (
              <div 
                key={item.id}
                className="bg-white rounded-20px overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col group"
              >
                {/* Thumbnail Image */}
                <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                  <img 
                    src={item.imageUrl} 
                    alt={item.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  
                  {/* Item Type Badge */}
                  <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-white shadow-sm ${
                    item.type === 'rent' ? 'bg-blue-500' :
                    item.type === 'borrow' ? 'bg-amber-500' :
                    item.type === 'exchange' ? 'bg-indigo-500' :
                    item.type === 'donation' ? 'bg-emerald-500' :
                    'bg-slate-700'
                  }`}>
                    {item.type}
                  </span>

                  {/* Distance badge */}
                  <span className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-sm text-white px-2 py-0.5 rounded text-[10px] font-medium flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-red-400" />
                    <span>{item.distanceKm} km</span>
                  </span>
                </div>

                {/* Card Content */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                      <span>{item.category}</span>
                      <span>{item.views} views</span>
                    </div>
                    <h4 className="font-semibold text-slate-800 text-sm line-clamp-1 group-hover:text-primary transition-colors">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  {/* Footer Stats / Value */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">
                        {item.type === 'rent' ? 'Rental Rate' :
                         item.type === 'sell' ? 'Price' :
                         item.type === 'exchange' ? 'Exchange For' :
                         item.type === 'donation' ? 'Donation' :
                         'Value'}
                      </span>
                      <span className="text-xs font-bold text-slate-800">
                        {item.type === 'rent' ? `₹${item.price}/day` :
                         item.type === 'sell' ? `₹${item.price}` :
                         item.type === 'exchange' ? `${item.exchangeFor}` :
                         item.type === 'donation' ? `Free` :
                         `₹${item.originalValue} value`}
                      </span>
                    </div>

                    {/* Lenders Information */}
                    <div className="flex items-center gap-1.5 text-right">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-semibold text-slate-700 leading-none">{item.ownerName}</span>
                        <span className="text-[9px] text-emerald-600 font-bold flex items-center justify-end gap-0.5 mt-0.5">
                          <ShieldCheck className="h-2.5 w-2.5 fill-emerald-500 text-white" />
                          <span>{item.ownerTrustScore}% Trust</span>
                        </span>
                      </div>
                      <img 
                        src={item.ownerAvatar} 
                        alt={item.ownerName} 
                        className="h-6 w-6 rounded-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Primary card CTA */}
                  <button
                    onClick={() => setDetailItem(item)}
                    className="w-full mt-1.5 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View Details</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DETAIL MODAL */}
      {detailItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-20px max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200/80 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Image banner */}
            <div className="relative h-56 w-full">
              <img src={detailItem.imageUrl} alt={detailItem.title} className="w-full h-full object-cover" />
              <button
                onClick={() => setDetailItem(null)}
                className="absolute top-4 right-4 p-2 bg-slate-900/70 text-white hover:bg-slate-900 rounded-full cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-white ${
                detailItem.type === 'rent' ? 'bg-blue-500' :
                detailItem.type === 'borrow' ? 'bg-amber-500' :
                detailItem.type === 'exchange' ? 'bg-indigo-500' :
                detailItem.type === 'donation' ? 'bg-emerald-500' :
                'bg-slate-700'
              }`}>
                {detailItem.type}
              </span>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div>
                <span className="text-[10px] font-semibold text-primary uppercase tracking-wider">{detailItem.category}</span>
                <h3 className="font-display font-bold text-xl text-slate-800 leading-tight mt-0.5">{detailItem.title}</h3>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  <span>Located in <strong>{detailItem.society}</strong> ({detailItem.distanceKm} km away)</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                {detailItem.description}
              </p>

              {/* Owner Info Bar */}
              <div className="flex items-center justify-between p-3 border border-slate-100 rounded-2xl">
                <div className="flex items-center gap-2.5">
                  <img src={detailItem.ownerAvatar} alt={detailItem.ownerName} className="h-10 w-10 rounded-full object-cover" />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Lender: {detailItem.ownerName}</span>
                    <span className="text-[10px] text-slate-500 block">Joined {detailItem.ownerTrustScore > 90 ? 'Suncity resident since 2025' : 'Verified Resident'}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 border border-emerald-100">
                    <ShieldCheck className="h-3.5 w-3.5 fill-emerald-500 text-white" />
                    <span>{detailItem.ownerTrustScore}% Trust Rating</span>
                  </div>
                </div>
              </div>

              {/* Rental / Donation / Buy Action Segment */}
              {detailItem.type === 'rent' && (
                <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100/60 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-700">Daily Rental:</span>
                    <span className="font-bold text-slate-900">₹{detailItem.price}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-700">Refundable Security Deposit:</span>
                    <span className="font-bold text-slate-900">₹{detailItem.deposit}</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <label className="text-slate-600 font-medium whitespace-nowrap">Duration (days):</label>
                    <input 
                      type="number" 
                      min="1" 
                      max="30"
                      value={rentalDays} 
                      onChange={(e) => setRentalDays(Math.max(1, Number(e.target.value)))}
                      className="w-16 px-2 py-1 bg-white border border-slate-200 rounded text-center text-slate-800 focus:outline-none focus:border-primary"
                    />
                    <span className="text-slate-400 font-bold">= Total: ₹{(detailItem.price || 0) * rentalDays} + ₹{detailItem.deposit} deposit</span>
                  </div>

                  {detailItem.ownerId === user.id ? (
                    <div className="space-y-3">
                      <div className="text-center text-xs text-slate-500 italic">This is your listing.</div>
                      <button
                        onClick={() => {
                          const nextStatus = detailItem.status === 'active' ? 'archived' : 'active';
                          onUpdateListingStatus(detailItem.id, nextStatus);
                          setDetailItem(null);
                        }}
                        className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-amber-500/10 cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Zap className="h-4 w-4" />
                        <span>{detailItem.status === 'active' ? 'Archive Listing' : 'Restore Listing'}</span>
                      </button>
                      <button
                        onClick={() => {
                          onDeleteListing(detailItem.id);
                          setDetailItem(null);
                        }}
                        className="w-full py-2.5 bg-red-500 hover:bg-red-600 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-red-500/10 cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>Delete Listing</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        onBookRental({
                          listingId: detailItem.id,
                          listingTitle: detailItem.title,
                          listingImage: detailItem.imageUrl,
                          ownerId: detailItem.ownerId,
                          totalPrice: (detailItem.price || 0) * rentalDays,
                          deposit: detailItem.deposit || 0,
                          startDate: '2026-07-11',
                          endDate: `2026-07-${11 + rentalDays}`
                        });
                        setDetailItem(null);
                      }}
                      className="w-full py-2.5 bg-primary hover:bg-blue-600 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Calendar className="h-4 w-4" />
                      <span>Request Booking & Lock Deposit</span>
                    </button>
                  )}
                </div>
              )}

              {detailItem.type === 'donation' && (
                <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/60 text-center space-y-2">
                  <div className="text-xs text-slate-700 leading-relaxed font-semibold flex items-center justify-center gap-1 text-emerald-800">
                    <Coins className="h-4 w-4 text-emerald-600" />
                    <span>NGO collections earn you +50 Reward Points!</span>
                  </div>
                  {detailItem.ownerId === user.id ? (
                    <div className="text-center text-xs text-slate-500 italic">This is your donation listing.</div>
                  ) : (
                    <button
                      onClick={() => {
                        onClaimDonation({
                          listingId: detailItem.id,
                          listingTitle: detailItem.title,
                          listingImage: detailItem.imageUrl,
                          ngoName: 'Goonj NGO (Gurugram Shelter)',
                          claimantId: user.id
                        });
                        setDetailItem(null);
                      }}
                      className="w-full py-2.5 bg-secondary hover:bg-emerald-600 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-emerald-500/10 cursor-pointer"
                    >
                      <span>Claim Donation for Goonj NGO Pick-up</span>
                    </button>
                  )}
                </div>
              )}

              {(detailItem.type === 'borrow' || detailItem.type === 'exchange' || detailItem.type === 'sell') && (
                <div className="space-y-2">
                  {detailItem.ownerId === user.id ? (
                    <div className="text-center text-xs text-slate-500 italic">This is your listing.</div>
                  ) : (
                    <button
                      onClick={() => {
                        onStartChat(detailItem);
                        setDetailItem(null);
                      }}
                      className="w-full py-2.5 bg-primary hover:bg-blue-600 text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-blue-500/10"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>
                        {detailItem.type === 'sell' ? 'Negotiate / Make Offer' :
                         detailItem.type === 'exchange' ? 'Propose Exchange' : 'Request Borrow'}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CREATE LISTING MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-20px max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200/80 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <div className="flex items-center gap-1.5 text-slate-800">
                <Sparkles className="h-4.5 w-4.5 text-primary" />
                <h3 className="font-display font-bold text-base">List a New Neighbor Spare</h3>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="p-1.5 hover:bg-slate-100 rounded-full text-slate-500 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateSubmit} className="p-6 overflow-y-auto max-h-[75vh] space-y-4">
              {/* Title & AI assist */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">Item Title</label>
                  <button
                    type="button"
                    onClick={handleAiAutoFill}
                    disabled={isAiGenerating || !formTitle}
                    className="flex items-center gap-1 text-[11px] font-semibold text-primary hover:text-blue-700 disabled:text-slate-400 cursor-pointer transition-colors"
                    title="Write a simple word first like 'chess set', then click this to auto-generate full details"
                  >
                    <Zap className="h-3.5 w-3.5 fill-current" />
                    <span>{isAiGenerating ? 'Kartik Auto-Filling...' : 'Auto-Fill with AI Kartik'}</span>
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="e.g. Philips Steam Iron, Xbox One S console..."
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                  required
                />
              </div>

              {/* AI Status Tip banner */}
              {aiTip && (
                <div className="p-2.5 bg-amber-50 text-amber-800 text-[10px] rounded-xl font-medium border border-amber-200/60 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  <span>{aiTip}</span>
                </div>
              )}

              {/* Listing Purpose & Category */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Listing Type</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as ListingType)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                  >
                    <option value="rent">Rent Out</option>
                    <option value="sell">Sell</option>
                    <option value="borrow">Lend Free (Borrow)</option>
                    <option value="exchange">Exchange</option>
                    <option value="donation">Donate to NGO</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                  >
                    <option value="Tools & Utilities">Tools & Utilities</option>
                    <option value="Electronics & Gadgets">Electronics & Gadgets</option>
                    <option value="Home & Kitchen">Home & Kitchen</option>
                    <option value="Books & Media">Books & Media</option>
                    <option value="Fitness & Sports">Fitness & Sports</option>
                    <option value="NGO Donations">NGO Donations</option>
                  </select>
                </div>
              </div>

              {/* Pricing Rules based on selection */}
              {formType === 'rent' && (
                <div className="grid grid-cols-2 gap-4 p-3 bg-blue-50/40 border border-blue-100 rounded-xl">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-blue-800">Daily Rent (₹)</label>
                    <input
                      type="number"
                      placeholder="e.g. 100"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-blue-800">Refundable Deposit (₹)</label>
                    <input
                      type="number"
                      placeholder="e.g. 500"
                      value={formDeposit}
                      onChange={(e) => setFormDeposit(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>
              )}

              {formType === 'sell' && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Sale Price (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 1200"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                    required
                  />
                </div>
              )}

              {formType === 'exchange' && (
                <div className="p-3 bg-indigo-50/40 border border-indigo-100 rounded-xl space-y-1.5">
                  <label className="text-xs font-bold text-indigo-800">What do you want to exchange this for?</label>
                  <input
                    type="text"
                    placeholder="e.g. Stephen King novels, Board games..."
                    value={formExchangeFor}
                    onChange={(e) => setFormExchangeFor(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                    required
                  />
                </div>
              )}

              {formType === 'borrow' && (
                <div className="p-3 bg-amber-50/40 border border-amber-100 rounded-xl space-y-1.5">
                  <label className="text-xs font-bold text-amber-800">Estimated Reference Value (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 1000"
                    value={formOriginalValue}
                    onChange={(e) => setFormOriginalValue(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                  />
                </div>
              )}

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Description & Pickup Guidelines</label>
                <textarea
                  placeholder="Give details about state, charging cable status, pickup timing, safety specifications..."
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                />
              </div>

              {/* Image URL with templates */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Item Image URL (Optional)</label>
                <input
                  type="text"
                  placeholder="Paste any photo web link, or leave blank to auto-assign a high-quality preset"
                  value={formImageUrl}
                  onChange={(e) => setFormImageUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-primary"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full mt-4 py-3 bg-primary hover:bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/15 cursor-pointer transition-all text-center flex items-center justify-center gap-2"
              >
                <span>Publish Listing to Neighborhood</span>
                <PlusCircle className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
