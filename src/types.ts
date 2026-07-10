export type ListingType = 'sell' | 'rent' | 'borrow' | 'exchange' | 'donation';

export interface User {
  id: string;
  name: string;
  avatar: string;
  distanceKm: number;
  rating: number;
  trustScore: number; // 0 to 100
  isVerified: boolean;
  society: string;
  joinedDate: string;
  rewardPoints: number;
  badges: string[];
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  category: string;
  type: ListingType;
  price?: number; // for sale or rent rate
  deposit?: number; // for rent
  rentPeriod?: 'hour' | 'day' | 'week';
  originalValue?: number; // for exchange or borrow reference
  exchangeFor?: string; // e.g. "Fiction novels" or "Board games"
  imageUrl: string;
  ownerId: string;
  ownerName: string;
  ownerAvatar: string;
  ownerTrustScore: number;
  distanceKm: number;
  society: string;
  status: 'active' | 'rented' | 'sold' | 'archived';
  createdAt: string;
  likes: number;
  views: number;
  isNgoCollection?: boolean;
}

export interface RentalRequest {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  renterId: string;
  renterName: string;
  ownerId: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  deposit: number;
  status: 'pending' | 'approved' | 'active' | 'completed' | 'rejected' | 'returned';
  qrCodeValue?: string;
  createdAt: string;
}

export interface DonationRequest {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  ngoName: string;
  claimantId: string; // user or NGO representative
  status: 'claimed' | 'picked_up' | 'completed';
  impactKgCo2?: number; // Environmental impact estimate!
  pointsEarned: number;
  createdAt: string;
}

export interface Ride {
  id: string;
  driverId: string;
  driverName: string;
  driverAvatar: string;
  driverTrustScore: number;
  vehicleModel: string;
  from: string;
  to: string;
  date: string;
  time: string;
  totalSeats: number;
  availableSeats: number;
  pricePerSeat: number;
  description: string;
  status: 'active' | 'completed' | 'cancelled';
  joinedUsers: { userId: string; name: string; avatar: string; seats: number }[];
  distanceKm: number;
}

export interface ServiceProvider {
  id: string;
  title: string; // e.g. "Expert Mathematics Tutor"
  category: 'Cook' | 'Tutor' | 'Electrician' | 'Plumber' | 'Cleaner' | 'Gardener' | 'Carpenter';
  providerName: string;
  providerAvatar: string;
  rate: string; // e.g. "₹400 / Hour"
  description: string;
  rating: number;
  reviewsCount: number;
  isVerified: boolean;
  availability: string; // e.g. "Weekends & Evenings"
  distanceKm: number;
  society: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
  imageUrl?: string;
  offerPrice?: number; // optional price negotiation offer
  offerStatus?: 'pending' | 'accepted' | 'rejected';
}

export interface ChatRoom {
  id: string;
  listingId?: string;
  listingTitle?: string;
  listingImage?: string;
  listingType?: ListingType;
  listingPrice?: number;
  participantId: string;
  participantName: string;
  participantAvatar: string;
  participantTrustScore: number;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: ChatMessage[];
}

export interface Notification {
  id: string;
  title: string;
  description: string;
  type: 'rental' | 'offer' | 'donation' | 'ride' | 'system' | 'reward';
  time: string;
  read: boolean;
  actionUrl?: string;
}

export interface RewardTransaction {
  id: string;
  title: string;
  points: number;
  type: 'credit' | 'debit';
  date: string;
}
