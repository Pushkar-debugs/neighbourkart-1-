import React, { useState, useEffect } from 'react';
import { 
  CURRENT_USER, 
  INITIAL_LISTINGS, 
  INITIAL_RIDES, 
  INITIAL_SERVICES, 
  INITIAL_CHATS, 
  INITIAL_NOTIFICATIONS, 
  INITIAL_REWARDS_HISTORY,
  getLocalStorageData,
  setLocalStorageData
} from './data/mockData';
import { Listing, RentalRequest, Ride, ServiceProvider, ChatRoom, ChatMessage, Notification, RewardTransaction, User } from './types';

// Supabase services
import { isSupabaseConfigured } from './lib/supabase';
import { 
  fetchListings, 
  createListing, 
  updateListingStatus, 
  deleteListing,
  fetchRentals, 
  createRentalRequest, 
  updateRentalRequestStatus, 
  fetchRides, 
  createRide, 
  updateRideJoinedUsers, 
  deleteRide,
  updateRideStatus,
  fetchChatRooms, 
  createChatRoomInDB, 
  createChatMessageInDB, 
  updateMessageOfferStatusInDB,
  syncUserProfile,
  updateUserProfileInDB
} from './lib/supabaseService';

// Components
import Header from './components/common/Header';
import Sidebar from './components/common/Sidebar';
import AnimatedBackground from './components/background/AnimatedBackground';

// Pages
import LandingPage from './pages/landing/LandingPage';
import MarketplaceFeed from './pages/marketplace/MarketplaceFeed';
import AiAssistant from './pages/ai/AiAssistant';
import RentalsManager from './pages/rentals/RentalsManager';
import DonationsManager from './pages/donations/DonationsManager';
import RidesManager from './pages/rides/RidesManager';
import ServicesManager from './pages/services/ServicesManager';
import ChatRoomManager from './pages/messages/ChatRoomManager';
import ProfileAndTrust from './pages/profile/ProfileAndTrust';
import AnalyticsDashboard from './pages/analytics/AnalyticsDashboard';
import AuthPage from './pages/auth/AuthPage';

// Lucide Icons
import { Bell, X, CheckCircle, Info, Sparkles, UserCheck } from 'lucide-react';

export default function App() {
  // Navigation active tab
  const [activeTab, setActiveTab] = useState('landing');
  const [searchTerm, setSearchTerm] = useState('');

  // Authentication status
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => getLocalStorageData('is_authenticated', false));

  // Local state persisted using localStorage helpers
  const [user, setUser] = useState<User>(() => getLocalStorageData('user_me', CURRENT_USER));
  const [listings, setListings] = useState<Listing[]>(() => getLocalStorageData('listings', INITIAL_LISTINGS));
  const [rides, setRides] = useState<Ride[]>(() => getLocalStorageData('rides', INITIAL_RIDES));
  const [services] = useState<ServiceProvider[]>(() => getLocalStorageData('services', INITIAL_SERVICES));
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>(() => getLocalStorageData('chat_rooms', INITIAL_CHATS));
  const [notifications, setNotifications] = useState<Notification[]>(() => getLocalStorageData('notifications', INITIAL_NOTIFICATIONS));
  const [rewardsHistory, setRewardsHistory] = useState<RewardTransaction[]>(() => getLocalStorageData('rewards_history', INITIAL_REWARDS_HISTORY));
  const [rentals, setRentals] = useState<RentalRequest[]>(() => getLocalStorageData('rentals', []));
  const [donationRequests, setDonationRequests] = useState<any[]>(() => getLocalStorageData('donation_requests', []));

  // Sidebar notifications drawer status
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);

  // Sync state to localStorage on every update
  useEffect(() => {
    setLocalStorageData('is_authenticated', isAuthenticated);
  }, [isAuthenticated]);

  // Load real database data from Supabase if configured and authenticated
  useEffect(() => {
    if (isAuthenticated && isSupabaseConfigured) {
      const loadSupabaseData = async () => {
        try {
          // Sync user profile first
          const syncedUser = await syncUserProfile(user);
          setUser(syncedUser);

          // Fetch marketplace listings
          const dbListings = await fetchListings(listings);
          setListings(dbListings);

          // Fetch rental requests
          const dbRentals = await fetchRentals(rentals);
          setRentals(dbRentals);

          // Fetch carpool rides
          const dbRides = await fetchRides(rides);
          setRides(dbRides);

          // Fetch chat rooms
          const dbChatRooms = await fetchChatRooms(user.id, chatRooms);
          setChatRooms(dbChatRooms);
        } catch (err) {
          console.error('Failed to load database data from Supabase:', err);
        }
      };
      loadSupabaseData();
    }
  }, [isAuthenticated]);

  // Sync state to localStorage on every update
  useEffect(() => {
    setLocalStorageData('user_me', user);
  }, [user]);

  useEffect(() => {
    setLocalStorageData('listings', listings);
  }, [listings]);

  useEffect(() => {
    setLocalStorageData('rides', rides);
  }, [rides]);

  useEffect(() => {
    setLocalStorageData('chat_rooms', chatRooms);
  }, [chatRooms]);

  useEffect(() => {
    setLocalStorageData('notifications', notifications);
  }, [notifications]);

  useEffect(() => {
    setLocalStorageData('rewards_history', rewardsHistory);
  }, [rewardsHistory]);

  useEffect(() => {
    setLocalStorageData('rentals', rentals);
  }, [rentals]);

  useEffect(() => {
    setLocalStorageData('donation_requests', donationRequests);
  }, [donationRequests]);

  // Unified rewards scoring utility
  const rewardUser = (points: number, description: string) => {
    const updatedPoints = user.rewardPoints + points;
    setUser(prev => ({ ...prev, rewardPoints: updatedPoints }));

    const newTx: RewardTransaction = {
      id: `tx-${Date.now()}`,
      title: description,
      points,
      type: 'credit',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
    };
    setRewardsHistory(prev => [newTx, ...prev]);

    // Create reward notification
    const newNotif: Notification = {
      id: `notif-${Date.now()}`,
      title: `Earned +${points} Points!`,
      description,
      type: 'reward',
      time: 'Just now',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // 1. ADD LISTING
  const handleAddListing = (newListing: Partial<Listing>) => {
    const freshListing: Listing = {
      id: `list-${Date.now()}`,
      title: newListing.title || 'Untitled Listing',
      description: newListing.description || 'No description.',
      category: newListing.category || 'Tools & Utilities',
      type: newListing.type || 'rent',
      price: newListing.price,
      deposit: newListing.deposit,
      exchangeFor: newListing.exchangeFor,
      originalValue: newListing.originalValue,
      imageUrl: newListing.imageUrl || 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600',
      ownerId: user.id,
      ownerName: user.name,
      ownerAvatar: user.avatar,
      ownerTrustScore: user.trustScore,
      distanceKm: 0.1, // listed by self
      society: user.society,
      status: 'active',
      createdAt: new Date().toISOString(),
      likes: 0,
      views: 1,
      isNgoCollection: newListing.isNgoCollection
    };

    setListings(prev => [freshListing, ...prev]);
    rewardUser(50, `Listed "${freshListing.title}" on the neighborhood marketplace`);
    
    // Cloud CRUD with Supabase
    createListing(freshListing);
  };

  // 2. BOOK RENTAL REQUEST
  const handleBookRental = (booking: any) => {
    const request: RentalRequest = {
      id: `rent-${Date.now()}`,
      listingId: booking.listingId,
      listingTitle: booking.listingTitle,
      listingImage: booking.listingImage,
      renterId: user.id,
      renterName: user.name,
      ownerId: booking.ownerId,
      startDate: booking.startDate,
      endDate: booking.endDate,
      totalPrice: booking.totalPrice,
      deposit: booking.deposit,
      status: 'pending',
      qrCodeValue: `NK-RENT-${Date.now()}`,
      createdAt: new Date().toISOString()
    };

    setRentals(prev => [request, ...prev]);

    // Create notification
    const newNotif: Notification = {
      id: `notif-${Date.now()}`,
      title: 'Rental Request Submitted',
      description: `Waiting for owner to approve your request for "${booking.listingTitle}".`,
      type: 'rental',
      time: 'Just now',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);

    // Cloud CRUD with Supabase
    createRentalRequest(request);

    // Automatically navigate to rentals tab to view status
    setActiveTab('rentals');
  };

  // 3. CLAIM DONATION FOR NGO
  const handleClaimDonation = (claim: any) => {
    const donation: any = {
      id: `don-${Date.now()}`,
      listingId: claim.listingId,
      listingTitle: claim.listingTitle,
      listingImage: claim.listingImage,
      ngoName: claim.ngoName,
      claimantId: claim.claimantId,
      status: 'claimed',
      impactKgCo2: 14.5,
      pointsEarned: 50,
      createdAt: new Date().toISOString()
    };

    setDonationRequests(prev => [donation, ...prev]);

    // Update listing status to rented/sold/archived
    setListings(prev => prev.map(item => item.id === claim.listingId ? { ...item, status: 'sold' } : item));

    rewardUser(50, `Donated "${claim.listingTitle}" to ${claim.ngoName}`);

    // Cloud CRUD with Supabase
    updateListingStatus(claim.listingId, 'sold');

    setActiveTab('donations');
  };

  // 4. INITIATE CHAT FROM LISTING
  const handleStartChat = (listing: Listing) => {
    // Check if chat room already exists
    const existingRoom = chatRooms.find(r => r.listingId === listing.id && r.participantId === listing.ownerId);
    
    if (existingRoom) {
      setActiveTab('chat');
      return;
    }

    const newRoom: ChatRoom = {
      id: `chat-${Date.now()}`,
      listingId: listing.id,
      listingTitle: listing.title,
      listingImage: listing.imageUrl,
      listingType: listing.type,
      listingPrice: listing.price,
      participantId: listing.ownerId,
      participantName: listing.ownerName,
      participantAvatar: listing.ownerAvatar,
      participantTrustScore: listing.ownerTrustScore,
      lastMessage: `Hi ${listing.ownerName}, I am interested in your ${listing.title}.`,
      lastMessageTime: 'Just now',
      unreadCount: 0,
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderId: user.id,
          senderName: user.name,
          content: `Hi ${listing.ownerName}, I am interested in your ${listing.title}. Is it available?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]
    };

    setChatRooms(prev => [newRoom, ...prev]);
    
    // Cloud CRUD with Supabase
    createChatRoomInDB(newRoom);
    
    setActiveTab('chat');
  };

  // 5. SEND MESSAGE & AUTOMATED NEIGHBOR RESPONSE SIMULATION
  const handleSendMessage = (roomId: string, content: string, offerPrice?: number) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: user.id,
      senderName: user.name,
      content,
      timestamp,
      offerPrice,
      offerStatus: offerPrice ? 'pending' : undefined
    };

    setChatRooms(prev => prev.map(room => {
      if (room.id === roomId) {
        return {
          ...room,
          lastMessage: content,
          lastMessageTime: 'Just now',
          messages: [...room.messages, newMessage]
        };
      }
      return room;
    }));

    // Cloud CRUD with Supabase
    createChatMessageInDB(roomId, newMessage);

    // Trigger funny simulated polite neighbor responses after 1.5 seconds!
    const activeRoom = chatRooms.find(r => r.id === roomId);
    if (!activeRoom) return;

    setTimeout(() => {
      let replyText = `Hi there! Thanks for reaching out. Yes, that works for me. We can meet near the lobby desk tomorrow evening!`;
      
      if (offerPrice) {
        if (offerPrice < (activeRoom.listingPrice || 0) * 0.7) {
          replyText = `Oh, ₹${offerPrice} is a bit too low for me neighbor. Can we meet halfway around ₹${Math.round((activeRoom.listingPrice || 0) * 0.85)}?`;
        } else {
          replyText = `₹${offerPrice} sounds like a fair price to a neighbor! I have updated the transaction card. You can accept to lock the handoff slot.`;
        }
      } else {
        const lower = content.toLowerCase();
        if (lower.includes('where') || lower.includes('meet') || lower.includes('pick')) {
          replyText = `Let's meet near Block A lift lobby or our Suncity security gate. Does 7:00 PM tonight work for you?`;
        } else if (lower.includes('condition') || lower.includes('charge') || lower.includes('work')) {
          replyText = `It is in perfect condition! Cleaned, fully functional, and came with its original accessories. I charge it full before giving it.`;
        }
      }

      const neighborMsg: ChatMessage = {
        id: `msg-sim-${Date.now()}`,
        senderId: activeRoom.participantId,
        senderName: activeRoom.participantName,
        content: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatRooms(prev => prev.map(room => {
        if (room.id === roomId) {
          return {
            ...room,
            lastMessage: replyText,
            lastMessageTime: 'Just now',
            messages: [...room.messages, neighborMsg]
          };
        }
        return room;
      }));

      // Cloud CRUD with Supabase
      createChatMessageInDB(roomId, neighborMsg);

      // Create notification
      const roomNotif: Notification = {
        id: `notif-${Date.now()}`,
        title: `Message from ${activeRoom.participantName}`,
        description: replyText,
        type: 'offer',
        time: 'Just now',
        read: false
      };
      setNotifications(prev => [roomNotif, ...prev]);

    }, 1500);
  };

  // 6. NEGOTIATE OFFER ACCEPTED / REJECTED
  const handleAcceptOffer = (roomId: string, messageId: string) => {
    setChatRooms(prev => prev.map(room => {
      if (room.id === roomId) {
        return {
          ...room,
          messages: room.messages.map(m => m.id === messageId ? { ...m, offerStatus: 'accepted' } : m)
        };
      }
      return room;
    }));

    // Cloud CRUD with Supabase
    updateMessageOfferStatusInDB(roomId, messageId, 'accepted');

    // Generate active rental slot automatically
    const targetRoom = chatRooms.find(r => r.id === roomId);
    if (targetRoom) {
      const matchedMsg = targetRoom.messages.find(m => m.id === messageId);
      const request: RentalRequest = {
        id: `rent-${Date.now()}`,
        listingId: targetRoom.listingId || `list-${Date.now()}`,
        listingTitle: targetRoom.listingTitle || 'Local item',
        listingImage: targetRoom.listingImage || 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=150',
        renterId: user.id,
        renterName: user.name,
        ownerId: targetRoom.participantId,
        startDate: '2026-07-11',
        endDate: '2026-07-13',
        totalPrice: matchedMsg?.offerPrice || 100,
        deposit: 0,
        status: 'approved',
        createdAt: new Date().toISOString()
      };
      setRentals(prev => [request, ...prev]);

      // Cloud CRUD with Supabase
      createRentalRequest(request);
    }

    // Success notification
    const notif: Notification = {
      id: `notif-${Date.now()}`,
      title: 'Offer Card Accepted!',
      description: 'You have locked the pricing. Your neighborhood transaction is approved.',
      type: 'rental',
      time: 'Just now',
      read: false
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const handleRejectOffer = (roomId: string, messageId: string) => {
    setChatRooms(prev => prev.map(room => {
      if (room.id === roomId) {
        return {
          ...room,
          messages: room.messages.map(m => m.id === messageId ? { ...m, offerStatus: 'rejected' } : m)
        };
      }
      return room;
    }));

    // Cloud CRUD with Supabase
    updateMessageOfferStatusInDB(roomId, messageId, 'rejected');
  };

  // 7. POST A RIDE COMMUTE
  const handlePostRide = (newRide: Partial<Ride>) => {
    const freshRide: Ride = {
      id: `ride-${Date.now()}`,
      driverId: user.id,
      driverName: user.name,
      driverAvatar: user.avatar,
      driverTrustScore: user.trustScore,
      vehicleModel: newRide.vehicleModel || 'Sedan (White)',
      from: newRide.from || '',
      to: newRide.to || '',
      date: newRide.date || '2026-07-11',
      time: newRide.time || '08:30 AM',
      totalSeats: newRide.totalSeats || 3,
      availableSeats: newRide.availableSeats || 3,
      pricePerSeat: newRide.pricePerSeat || 100,
      description: newRide.description || 'Sedan commute',
      status: 'active',
      joinedUsers: [],
      distanceKm: 0.1
    };

    setRides(prev => [freshRide, ...prev]);
    rewardUser(40, `Published commute route to "${freshRide.to}"`);

    // Cloud CRUD with Supabase
    createRide(freshRide);
  };

  // 8. JOIN CARPOOL RIDE
  const handleJoinRide = (rideId: string) => {
    let updatedRide: Ride | null = null;
    setRides(prev => prev.map(r => {
      if (r.id === rideId) {
        const alreadyJoined = r.joinedUsers.some(ju => ju.userId === user.id);
        if (alreadyJoined) return r;

        updatedRide = {
          ...r,
          availableSeats: Math.max(0, r.availableSeats - 1),
          joinedUsers: [...r.joinedUsers, { userId: user.id, name: user.name, avatar: user.avatar, seats: 1 }]
        };
        return updatedRide;
      }
      return r;
    }));

    if (updatedRide) {
      // Cloud CRUD with Supabase
      updateRideJoinedUsers(rideId, (updatedRide as Ride).joinedUsers, (updatedRide as Ride).availableSeats);
    }

    // Create success notification
    const newNotif: Notification = {
      id: `notif-${Date.now()}`,
      title: 'Carpool Joined!',
      description: 'You have joined the ride commute route. Driver has been notified.',
      type: 'ride',
      time: 'Just now',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleDeleteListing = (listingId: string) => {
    setListings(prev => prev.filter(item => item.id !== listingId));
    deleteListing(listingId);
  };

  const handleDeleteRide = (rideId: string) => {
    setRides(prev => prev.filter(item => item.id !== rideId));
    deleteRide(rideId);
  };

  const handleUpdateListingStatus = (listingId: string, status: Listing['status']) => {
    setListings(prev => prev.map(item => item.id === listingId ? { ...item, status } : item));
    updateListingStatus(listingId, status);
  };

  const handleUpdateRideStatus = (rideId: string, status: Ride['status']) => {
    setRides(prev => prev.map(item => item.id === rideId ? { ...item, status } : item));
    updateRideStatus(rideId, status);
  };

  // 9. BOOK LOCAL HELPER SERVICE
  const handleBookService = (serviceName: string, providerName: string) => {
    rewardUser(20, `Booked appointment slot with "${providerName}" for "${serviceName}"`);

    // Notification
    const servNotif: Notification = {
      id: `notif-${Date.now()}`,
      title: 'Service Appointed',
      description: `Appointment confirmed with ${providerName}. They will call you shortly.`,
      type: 'system',
      time: 'Just now',
      read: false
    };
    setNotifications(prev => [servNotif, ...prev]);
  };

  // 10. REDEEM WALLET COUPON
  const handleRedeemCoupon = (points: number, code: string) => {
    setUser(prev => ({ ...prev, rewardPoints: Math.max(0, prev.rewardPoints - points) }));

    const newTx: RewardTransaction = {
      id: `tx-${Date.now()}`,
      title: `Redeemed Coupon "${code}"`,
      points,
      type: 'debit',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
    };
    setRewardsHistory(prev => [newTx, ...prev]);
  };

  // 11. UPDATE RENTAL STATUS (PICK UP / RETURN CONFIRM)
  const handleUpdateRentalStatus = (id: string, status: RentalRequest['status']) => {
    setRentals(prev => prev.map(r => {
      if (r.id === id) {
        return { ...r, status };
      }
      return r;
    }));

    // Cloud CRUD with Supabase
    updateRentalRequestStatus(id, status);

    if (status === 'returned') {
      const target = rentals.find(r => r.id === id);
      if (target) {
        rewardUser(50, `Returned "${target.listingTitle}" safely back to neighbor`);
      }
    }
  };

  // Close notifications drawer
  const handleClearNotifications = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleOpenProfile = () => {
    setActiveTab('profile');
  };

  const unreadChats = chatRooms.reduce((acc, r) => acc + r.unreadCount, 0);

  if (!isAuthenticated) {
    return (
      <AuthPage 
        onAuthSuccess={(authUser) => {
          setUser(authUser);
          setIsAuthenticated(true);
          setActiveTab('landing');
        }}
        onSkipAuth={() => {
          setIsAuthenticated(true);
          setActiveTab('landing');
        }}
      />
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden font-sans text-slate-800 bg-background-slate">
      <AnimatedBackground />
      {/* Top Header navbar */}
      <Header
        user={user}
        notifications={notifications}
        onOpenNotifications={() => setShowNotifDrawer(true)}
        onOpenProfile={handleOpenProfile}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main split: Sidebar + Active screen */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          unreadChats={unreadChats}
        />

        {/* Dynamic page render */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {activeTab === 'landing' && (
            <LandingPage 
              onStartClick={() => setActiveTab('marketplace')} 
              onAiClick={() => setActiveTab('ai_assistant')} 
            />
          )}

          {activeTab === 'marketplace' && (
            <MarketplaceFeed
              user={user}
              listings={listings}
              onAddListing={handleAddListing}
              onBookRental={handleBookRental}
              onClaimDonation={handleClaimDonation}
              onStartChat={handleStartChat}
              onDeleteListing={handleDeleteListing}
              onUpdateListingStatus={handleUpdateListingStatus}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
            />
          )}

          {activeTab === 'ai_assistant' && (
            <AiAssistant 
              user={user} 
              onUpdatePoints={(p) => setUser(prev => ({ ...prev, rewardPoints: prev.rewardPoints + p }))} 
            />
          )}

          {activeTab === 'rentals' && (
            <RentalsManager
              user={user}
              rentals={rentals}
              onApproveRental={(id) => setRentals(prev => prev.map(r => r.id === id ? { ...r, status: 'approved' } : r))}
              onRejectRental={(id) => setRentals(prev => prev.map(r => r.id === id ? { ...r, status: 'rejected' } : r))}
              onUpdateRentalStatus={handleUpdateRentalStatus}
            />
          )}

          {activeTab === 'donations' && (
            <DonationsManager
              user={user}
              listings={listings}
              onDonateSubmit={handleAddListing}
              donationRequests={donationRequests}
            />
          )}

          {activeTab === 'rides' && (
            <RidesManager
              user={user}
              rides={rides}
              onPostRide={handlePostRide}
              onJoinRide={handleJoinRide}
              onDeleteRide={handleDeleteRide}
              onUpdateRideStatus={handleUpdateRideStatus}
            />
          )}

          {activeTab === 'services' && (
            <ServicesManager
              user={user}
              services={services}
              onBookService={handleBookService}
            />
          )}

          {activeTab === 'chat' && (
            <ChatRoomManager
              user={user}
              chatRooms={chatRooms}
              onSendMessage={handleSendMessage}
              onAcceptOffer={handleAcceptOffer}
              onRejectOffer={handleRejectOffer}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileAndTrust
              user={user}
              rewardsHistory={rewardsHistory}
              onRedeemCoupon={handleRedeemCoupon}
              onSignOut={() => {
                setIsAuthenticated(false);
                setUser(CURRENT_USER);
                setActiveTab('landing');
              }}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsDashboard />
          )}
        </main>
      </div>

      {/* NOTIFICATIONS DRAWER OVERLAY */}
      {showNotifDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm">
          {/* Drawer backdrop dismiss */}
          <div className="flex-1" onClick={() => setShowNotifDrawer(false)}></div>
          
          {/* Drawer panel */}
          <div className="w-96 bg-white h-full shadow-2xl p-6 flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2 text-slate-800">
                <Bell className="h-5 w-5 text-primary" />
                <h3 className="font-display font-bold text-base">Community Alerts</h3>
              </div>
              <button 
                onClick={() => setShowNotifDrawer(false)}
                className="p-1.5 hover:bg-slate-100 rounded-full text-slate-500 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto py-4 space-y-3.5 pr-1">
              {notifications.length === 0 ? (
                <div className="text-center py-20 text-slate-400 text-xs">
                  All caught up! No unread neighbor alerts.
                </div>
              ) : (
                notifications.map((n) => (
                  <div 
                    key={n.id} 
                    className={`p-3.5 rounded-2xl border transition-all text-xs flex gap-3 ${
                      n.read ? 'bg-slate-50 border-slate-100 text-slate-600' : 'bg-blue-50/40 border-blue-100 text-slate-800 font-medium shadow-sm'
                    }`}
                  >
                    <div className="shrink-0 pt-0.5">
                      <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-slate-800 leading-tight">{n.title}</h4>
                      <p className="text-slate-500 text-[11px] leading-relaxed">{n.description}</p>
                      <span className="text-[9px] text-slate-400 block pt-1">{n.time}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Clear all footer */}
            <div className="pt-4 border-t border-slate-100 flex gap-3">
              <button
                onClick={() => {
                  handleClearNotifications();
                  setShowNotifDrawer(false);
                }}
                className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 font-bold text-xs rounded-xl transition-all cursor-pointer text-center"
              >
                Mark all as Read
              </button>
              <button
                onClick={() => {
                  setNotifications([]);
                  setShowNotifDrawer(false);
                }}
                className="flex-1 py-2 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-500 font-bold text-xs rounded-xl transition-all cursor-pointer text-center"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
