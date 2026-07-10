import { supabase, isSupabaseConfigured } from './supabase';
import { Listing, RentalRequest, Ride, ChatRoom, ChatMessage, Notification, RewardTransaction, User } from '../types';

// Convert database camelCase to snake_case mapping for Supabase or vice-versa if needed, 
// but to keep implementation extremely simple and robust, we can use exact column names or JSON objects.
// Let's write standard converters for strict PostgreSQL schema compatibility!

const convertListingFromDB = (item: any): Listing => ({
  id: item.id,
  title: item.title,
  description: item.description,
  category: item.category,
  type: item.type,
  price: item.price ? Number(item.price) : undefined,
  deposit: item.deposit ? Number(item.deposit) : undefined,
  rentPeriod: item.rent_period,
  originalValue: item.original_value ? Number(item.original_value) : undefined,
  exchangeFor: item.exchange_for,
  imageUrl: item.image_url,
  ownerId: item.owner_id,
  ownerName: item.owner_name,
  ownerAvatar: item.owner_avatar,
  ownerTrustScore: Number(item.owner_trust_score || 90),
  distanceKm: Number(item.distance_km || 0.5),
  society: item.society,
  status: item.status || 'active',
  createdAt: item.created_at,
  likes: Number(item.likes || 0),
  views: Number(item.views || 0),
  isNgoCollection: item.is_ngo_collection
});

const convertRentalFromDB = (item: any): RentalRequest => ({
  id: item.id,
  listingId: item.listing_id,
  listingTitle: item.listing_title,
  listingImage: item.listing_image,
  renterId: item.renter_id,
  renterName: item.renter_name,
  ownerId: item.owner_id,
  startDate: item.start_date,
  endDate: item.end_date,
  totalPrice: Number(item.total_price || 0),
  deposit: Number(item.deposit || 0),
  status: item.status || 'pending',
  qrCodeValue: item.qr_code_value,
  createdAt: item.created_at
});

const convertRideFromDB = (item: any): Ride => ({
  id: item.id,
  driverId: item.driver_id,
  driverName: item.driver_name,
  driverAvatar: item.driver_avatar,
  driverTrustScore: Number(item.driver_trust_score || 95),
  vehicleModel: item.vehicle_model,
  from: item.from_location,
  to: item.to_location,
  date: item.date,
  time: item.time,
  totalSeats: Number(item.total_seats || 3),
  availableSeats: Number(item.available_seats || 3),
  pricePerSeat: Number(item.price_per_seat || 0),
  description: item.description,
  status: item.status || 'active',
  joinedUsers: item.joined_users || [],
  distanceKm: Number(item.distance_km || 0.5)
});

// --- LISTINGS CRUD ---
export const fetchListings = async (fallback: Listing[]): Promise<Listing[]> => {
  if (!isSupabaseConfigured || !supabase) return fallback;
  try {
    const { data, error } = await supabase
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    if (data) return data.map(convertListingFromDB);
  } catch (err) {
    console.warn('Supabase fetch listings error, falling back:', err);
  }
  return fallback;
};

export const createListing = async (listing: Listing): Promise<boolean> => {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('listings').insert([{
      id: listing.id,
      title: listing.title,
      description: listing.description,
      category: listing.category,
      type: listing.type,
      price: listing.price,
      deposit: listing.deposit,
      rent_period: listing.rentPeriod,
      original_value: listing.originalValue,
      exchange_for: listing.exchangeFor,
      image_url: listing.imageUrl,
      owner_id: listing.ownerId,
      owner_name: listing.ownerName,
      owner_avatar: listing.ownerAvatar,
      owner_trust_score: listing.ownerTrustScore,
      distance_km: listing.distanceKm,
      society: listing.society,
      status: listing.status,
      created_at: listing.createdAt,
      likes: listing.likes,
      views: listing.views,
      is_ngo_collection: listing.isNgoCollection
    }]);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase create listing failed:', err);
    return false;
  }
};

export const updateListingStatus = async (id: string, status: Listing['status']): Promise<boolean> => {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase
      .from('listings')
      .update({ status })
      .eq('id', id);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase update listing status failed:', err);
    return false;
  }
};

export const deleteListing = async (id: string): Promise<boolean> => {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase
      .from('listings')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase delete listing failed:', err);
    return false;
  }
};

export const deleteRide = async (id: string): Promise<boolean> => {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase
      .from('rides')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase delete ride failed:', err);
    return false;
  }
};

export const updateRideStatus = async (id: string, status: Ride['status']): Promise<boolean> => {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase
      .from('rides')
      .update({ status })
      .eq('id', id);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase update ride status failed:', err);
    return false;
  }
};

// --- RENTALS CRUD ---
export const fetchRentals = async (fallback: RentalRequest[]): Promise<RentalRequest[]> => {
  if (!isSupabaseConfigured || !supabase) return fallback;
  try {
    const { data, error } = await supabase
      .from('rentals')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    if (data) return data.map(convertRentalFromDB);
  } catch (err) {
    console.warn('Supabase fetch rentals error, falling back:', err);
  }
  return fallback;
};

export const createRentalRequest = async (rental: RentalRequest): Promise<boolean> => {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('rentals').insert([{
      id: rental.id,
      listing_id: rental.listingId,
      listing_title: rental.listingTitle,
      listing_image: rental.listingImage,
      renter_id: rental.renterId,
      renter_name: rental.renterName,
      owner_id: rental.ownerId,
      start_date: rental.startDate,
      end_date: rental.endDate,
      total_price: rental.totalPrice,
      deposit: rental.deposit,
      status: rental.status,
      qr_code_value: rental.qrCodeValue,
      created_at: rental.createdAt
    }]);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase create rental request failed:', err);
    return false;
  }
};

export const updateRentalRequestStatus = async (id: string, status: RentalRequest['status']): Promise<boolean> => {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase
      .from('rentals')
      .update({ status })
      .eq('id', id);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase update rental status failed:', err);
    return false;
  }
};

// --- CARPOOL RIDES CRUD ---
export const fetchRides = async (fallback: Ride[]): Promise<Ride[]> => {
  if (!isSupabaseConfigured || !supabase) return fallback;
  try {
    const { data, error } = await supabase
      .from('rides')
      .select('*')
      .order('date', { ascending: true });

    if (error) throw error;
    if (data) return data.map(convertRideFromDB);
  } catch (err) {
    console.warn('Supabase fetch rides error, falling back:', err);
  }
  return fallback;
};

export const createRide = async (ride: Ride): Promise<boolean> => {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('rides').insert([{
      id: ride.id,
      driver_id: ride.driverId,
      driver_name: ride.driverName,
      driver_avatar: ride.driverAvatar,
      driver_trust_score: ride.driverTrustScore,
      vehicle_model: ride.vehicleModel,
      from_location: ride.from,
      to_location: ride.to,
      date: ride.date,
      time: ride.time,
      total_seats: ride.totalSeats,
      available_seats: ride.availableSeats,
      price_per_seat: ride.pricePerSeat,
      description: ride.description,
      status: ride.status,
      joined_users: ride.joinedUsers,
      distance_km: ride.distanceKm
    }]);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase create ride failed:', err);
    return false;
  }
};

export const updateRideJoinedUsers = async (rideId: string, joinedUsers: Ride['joinedUsers'], availableSeats: number): Promise<boolean> => {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase
      .from('rides')
      .update({ joined_users: joinedUsers, available_seats: availableSeats })
      .eq('id', rideId);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase join ride failed:', err);
    return false;
  }
};

// --- CHATS & MESSAGES CRUD ---
export const fetchChatRooms = async (userId: string, fallback: ChatRoom[]): Promise<ChatRoom[]> => {
  if (!isSupabaseConfigured || !supabase) return fallback;
  try {
    const { data: rooms, error: roomError } = await supabase
      .from('chat_rooms')
      .select('*');

    if (roomError) throw roomError;

    if (rooms) {
      // Fetch messages for each room to populate sub-messages
      const { data: messages, error: msgError } = await supabase
        .from('chat_messages')
        .select('*')
        .order('timestamp_raw', { ascending: true });

      if (msgError) throw msgError;

      const typedRooms = rooms as any[];
      const typedMessages = (messages || []) as any[];

      return typedRooms.map((room: any) => {
        const roomMessages = typedMessages
          .filter((m: any) => m.room_id === room.id)
          .map((m: any) => ({
            id: m.id,
            senderId: m.sender_id,
            senderName: m.sender_name,
            content: m.content,
            timestamp: m.timestamp,
            imageUrl: m.image_url,
            offerPrice: m.offer_price ? Number(m.offer_price) : undefined,
            offerStatus: m.offer_status
          }));

        return {
          id: room.id,
          listingId: room.listing_id,
          listingTitle: room.listing_title,
          listingImage: room.listing_image,
          listingType: room.listing_type,
          listingPrice: room.listing_price ? Number(room.listing_price) : undefined,
          participantId: room.participant_id,
          participantName: room.participant_name,
          participantAvatar: room.participant_avatar,
          participantTrustScore: Number(room.participant_trust_score || 90),
          lastMessage: room.last_message,
          lastMessageTime: room.last_message_time,
          unreadCount: Number(room.unread_count || 0),
          messages: roomMessages
        };
      });
    }
  } catch (err) {
    console.warn('Supabase fetch chats error, falling back:', err);
  }
  return fallback;
};

export const createChatRoomInDB = async (room: ChatRoom): Promise<boolean> => {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('chat_rooms').insert([{
      id: room.id,
      listing_id: room.listingId,
      listing_title: room.listingTitle,
      listing_image: room.listingImage,
      listing_type: room.listingType,
      listing_price: room.listingPrice,
      participant_id: room.participantId,
      participant_name: room.participantName,
      participant_avatar: room.participantAvatar,
      participant_trust_score: room.participantTrustScore,
      last_message: room.lastMessage,
      last_message_time: room.lastMessageTime,
      unread_count: room.unreadCount
    }]);
    if (error) throw error;
    
    // Insert initial message
    if (room.messages.length > 0) {
      await createChatMessageInDB(room.id, room.messages[0]);
    }
    return true;
  } catch (err) {
    console.error('Supabase create chat room failed:', err);
    return false;
  }
};

export const createChatMessageInDB = async (roomId: string, message: ChatMessage): Promise<boolean> => {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('chat_messages').insert([{
      id: message.id,
      room_id: roomId,
      sender_id: message.senderId,
      sender_name: message.senderName,
      content: message.content,
      timestamp: message.timestamp,
      image_url: message.imageUrl,
      offer_price: message.offerPrice,
      offer_status: message.offerStatus,
      timestamp_raw: new Date().toISOString()
    }]);
    if (error) throw error;

    // Update room's last message
    await supabase.from('chat_rooms')
      .update({ 
        last_message: message.content,
        last_message_time: message.timestamp 
      })
      .eq('id', roomId);

    return true;
  } catch (err) {
    console.error('Supabase send chat message failed:', err);
    return false;
  }
};

export const updateMessageOfferStatusInDB = async (roomId: string, messageId: string, status: 'accepted' | 'rejected'): Promise<boolean> => {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase
      .from('chat_messages')
      .update({ offer_status: status })
      .eq('id', messageId);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Supabase update offer status failed:', err);
    return false;
  }
};

// --- PROFILE SYNC ---
export const syncUserProfile = async (user: User): Promise<User> => {
  if (!isSupabaseConfigured || !supabase) return user;
  try {
    // Check if profile exists, otherwise insert
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error && error.code === 'PGRST116') {
      // Row not found, create new profile
      try {
        const { error: insertError } = await supabase.from('profiles').insert([{
          id: user.id,
          name: user.name,
          avatar: user.avatar,
          distance_km: user.distanceKm,
          rating: user.rating,
          trust_score: user.trustScore,
          is_verified: user.isVerified,
          society: user.society,
          joined_date: user.joinedDate,
          reward_points: user.rewardPoints,
          badges: user.badges
        }]);
        if (insertError) throw insertError;
      } catch (fallbackErr) {
        console.warn('Full profile insert failed, retrying with minimal column set:', fallbackErr);
        // Fallback to only basic columns present in standard profiles schema
        const { error: fallbackInsertError } = await supabase.from('profiles').insert([{
          id: user.id,
          name: user.name,
          avatar: user.avatar,
          distance_km: user.distanceKm,
          rating: user.rating,
          trust_score: user.trustScore
        }]);
        if (fallbackInsertError) throw fallbackInsertError;
      }
      return user;
    } else if (error) {
      throw error;
    }

    if (data) {
      return {
        id: data.id,
        name: data.name,
        avatar: data.avatar,
        distanceKm: Number(data.distance_km || 0),
        rating: Number(data.rating || 4.5),
        trustScore: Number(data.trust_score || 90),
        isVerified: !!data.is_verified,
        society: data.society || user.society,
        joinedDate: data.joined_date || user.joinedDate,
        rewardPoints: Number(data.reward_points || 0),
        badges: data.badges || []
      };
    }
  } catch (err) {
    console.warn('Profile sync failed, operating locally:', err);
  }
  return user;
};

export const updateUserProfileInDB = async (user: User): Promise<boolean> => {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: user.name,
          avatar: user.avatar,
          society: user.society,
          reward_points: user.rewardPoints,
          trust_score: user.trustScore,
          badges: user.badges
        })
        .eq('id', user.id);
      if (error) throw error;
      return true;
    } catch (fallbackErr) {
      console.warn('Full profile update failed, retrying with minimal column set:', fallbackErr);
      const { error } = await supabase
        .from('profiles')
        .update({
          name: user.name,
          avatar: user.avatar,
          trust_score: user.trustScore
        })
        .eq('id', user.id);
      if (error) throw error;
      return true;
    }
  } catch (err) {
    console.error('Supabase update profile failed:', err);
    return false;
  }
};
