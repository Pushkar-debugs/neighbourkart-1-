import React, { useState } from 'react';
import { 
  Sparkles, 
  Leaf, 
  Users, 
  ShieldAlert, 
  TrendingUp, 
  ChevronRight, 
  ArrowRight,
  HelpCircle,
  PlusCircle,
  Coins
} from 'lucide-react';

interface LandingPageProps {
  onStartClick: () => void;
  onAiClick: () => void;
}

export default function LandingPage({ onStartClick, onAiClick }: LandingPageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const stats = [
    { label: 'Verified Neighbors', value: '342', icon: Users, color: 'text-blue-500 bg-blue-50' },
    { label: 'Active Listings', value: '86', icon: Sparkles, color: 'text-amber-500 bg-amber-50' },
    { label: 'Carbon Saved (CO₂)', value: '1,240 kg', icon: Leaf, color: 'text-emerald-500 bg-emerald-50' },
    { label: 'Community Money Saved', value: '₹42,800', icon: Coins, color: 'text-indigo-500 bg-indigo-50' },
  ];

  const values = [
    {
      title: 'Trust Verified KYC',
      description: 'Every neighbor undergoes a structural verification of address and identity, with real-time community ratings.',
      icon: Users,
    },
    {
      title: 'AI-Powered Hyperlocal',
      description: 'Get automated title creation, instant price predictions, nearby matches, and chat with Kartik, our AI assistant.',
      icon: Sparkles,
    },
    {
      title: 'Eco-Friendly & Sustainable',
      description: 'Why buy what you can borrow? Reducing consumer waste, packaging, and shipping footprint one item at a time.',
      icon: Leaf,
    },
  ];

  const faqs = [
    {
      q: "How does NeighbourKart verify identity and address?",
      a: "We verify users through a secure KYC system: including address proof, apartment society directory matching, and mobile OTP. Verified users receive our signature 'Identity Badge' and high trust scores."
    },
    {
      q: "Is there a security deposit for high-value rentals?",
      a: "Yes! While borrowing is usually free or based on mutual trust, high-value rentals let lenders configure a secure, optional security deposit. This deposit is fully refunded once the item is safely returned."
    },
    {
      q: "How does Ride Sharing operate on NeighbourKart?",
      a: "Neighbors commuting on the same routes can list their available carpool seats and set a fair fuel-splitting price. You can view vehicle details and drivers' trust scores before booking."
    },
    {
      q: "What are Reward Points and how do I earn them?",
      a: "Reward Points are earned by engaging in community actions: listing items, completing rentals, giving donations to NGOs, and leaving ratings. These points can be redeemed for exclusive local coupons!"
    }
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50">
      {/* Hero Section */}
      <section className="relative px-8 py-16 text-center max-w-4xl mx-auto">
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-primary rounded-full text-xs font-semibold mb-6 animate-bounce">
          <Sparkles className="h-3.5 w-3.5 animate-spin" />
          <span>India\'s Hyperlocal AI Marketplace</span>
        </div>

        <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-tight text-slate-900 mb-6 leading-tight">
          Everything You Need is Already in Your <span className="text-primary bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Neighborhood</span>.
        </h1>

        <p className="text-slate-600 text-lg max-w-2xl mx-auto mb-8">
          NeighbourKart is an AI-powered marketplace connecting verified neighbors in a 2-5 km radius to rent, buy, sell, borrow, exchange, donate, or share rides. Reduce waste, save money, and strengthen community ties.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onStartClick}
            className="w-full sm:w-auto px-8 py-3.5 bg-primary hover:bg-blue-600 text-white font-medium rounded-2xl shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Explore Local Market</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={onAiClick}
            className="w-full sm:w-auto px-8 py-3.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>Chat with AI Kartik</span>
          </button>
        </div>
      </section>

      {/* Live Stats */}
      <section className="px-8 max-w-6xl mx-auto mb-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="glass-panel p-5 rounded-20px shadow-sm flex items-center gap-4 border border-slate-100">
                <div className={`p-3 rounded-2xl ${stat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-800 tracking-tight">{stat.value}</div>
                  <div className="text-xs text-slate-500 font-medium">{stat.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Core Values */}
      <section className="px-8 py-12 bg-slate-100/50 border-y border-slate-200">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-lg mx-auto mb-12">
            <h2 className="font-display font-bold text-2xl text-slate-800">Why Choose NeighbourKart?</h2>
            <p className="text-slate-500 text-sm mt-2">Connecting communities with modern convenience, safety parameters, and AI assist.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {values.map((val, i) => {
              const Icon = val.icon;
              return (
                <div key={i} className="bg-white p-6 rounded-20px shadow-sm border border-slate-200/60 flex flex-col items-start gap-4">
                  <div className="p-3 bg-blue-50 rounded-2xl text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold text-slate-800 text-lg">{val.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{val.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive FAQ Section */}
      <section className="px-8 py-16 max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <HelpCircle className="h-8 w-8 text-primary mx-auto mb-3" />
          <h2 className="font-display font-bold text-2xl text-slate-800">Frequently Asked Questions</h2>
          <p className="text-slate-500 text-sm mt-1">Everything you need to know about secure community exchange.</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div 
                key={idx} 
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden transition-all shadow-sm"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-5 text-left font-medium text-slate-800 hover:bg-slate-50 transition-colors"
                >
                  <span>{faq.q}</span>
                  <span className="text-primary font-bold text-lg">{isOpen ? '-' : '+'}</span>
                </button>
                {isOpen && (
                  <div className="p-5 pt-0 border-t border-slate-100 text-sm text-slate-600 leading-relaxed bg-slate-50">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
