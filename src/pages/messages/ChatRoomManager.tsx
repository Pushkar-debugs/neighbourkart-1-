import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  Send, 
  ShieldCheck, 
  Tag, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Coins
} from 'lucide-react';
import { ChatRoom, ChatMessage, User } from '../../types';

interface ChatRoomManagerProps {
  user: User;
  chatRooms: ChatRoom[];
  onSendMessage: (roomId: string, content: string, offerPrice?: number) => void;
  onAcceptOffer: (roomId: string, messageId: string) => void;
  onRejectOffer: (roomId: string, messageId: string) => void;
}

export default function ChatRoomManager({
  user,
  chatRooms,
  onSendMessage,
  onAcceptOffer,
  onRejectOffer,
}: ChatRoomManagerProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string>(chatRooms[0]?.id || '');
  const [inputText, setInputText] = useState('');
  
  // Offer modal / inputs
  const [offerPrice, setOfferPrice] = useState('');
  const [showOfferBox, setShowOfferBox] = useState(false);

  const activeRoom = chatRooms.find(r => r.id === selectedRoomId);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeRoom?.messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedRoomId) return;

    onSendMessage(selectedRoomId, inputText);
    setInputText('');
  };

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerPrice || !selectedRoomId) return;

    onSendMessage(selectedRoomId, `Sent an official negotiation offer of ₹${offerPrice}`, Number(offerPrice));
    setOfferPrice('');
    setShowOfferBox(false);
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-slate-50">
      {/* Side list of Chat Rooms */}
      <div className="w-80 border-r border-slate-200 bg-white flex flex-col">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="font-display font-bold text-sm text-slate-800">Neighbor Chats</h3>
          <p className="text-[10px] text-slate-400">Negotiations, logistics and handoffs</p>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {chatRooms.length === 0 ? (
            <div className="text-center py-10 px-4 text-slate-400">
              <MessageSquare className="h-8 w-8 mx-auto text-slate-300 mb-2" />
              <span className="text-xs font-semibold">No active chats</span>
            </div>
          ) : (
            chatRooms.map((room) => {
              const isSelected = room.id === selectedRoomId;
              return (
                <div
                  key={room.id}
                  onClick={() => setSelectedRoomId(room.id)}
                  className={`p-4 flex gap-3 cursor-pointer transition-colors ${
                    isSelected ? 'bg-blue-50/70 border-l-4 border-primary' : 'hover:bg-slate-50'
                  }`}
                >
                  <img src={room.participantAvatar} alt={room.participantName} className="h-10 w-10 rounded-full object-cover shrink-0" />
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-800 text-xs truncate">{room.participantName}</span>
                      <span className="text-[9px] text-slate-400">{room.lastMessageTime}</span>
                    </div>
                    {room.listingTitle && (
                      <span className="text-[10px] text-primary font-semibold block truncate">Re: {room.listingTitle}</span>
                    )}
                    <p className="text-[11px] text-slate-500 truncate">{room.lastMessage}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Main chat panel */}
      {activeRoom ? (
        <div className="flex-1 flex flex-col bg-white">
          {/* Chat Header details */}
          <div className="px-6 py-3 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={activeRoom.participantAvatar} alt={activeRoom.participantName} className="h-10 w-10 rounded-full object-cover" />
              <div>
                <span className="font-bold text-slate-800 text-xs block">{activeRoom.participantName}</span>
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                  <ShieldCheck className="h-3 w-3 fill-emerald-500 text-white" />
                  <span>{activeRoom.participantTrustScore}% Trust Score</span>
                </span>
              </div>
            </div>

            {/* Context Listing bar shortcut */}
            {activeRoom.listingTitle && (
              <div className="hidden sm:flex items-center gap-2.5 bg-white border border-slate-200/80 p-1.5 rounded-xl max-w-xs shadow-sm">
                <img src={activeRoom.listingImage} alt={activeRoom.listingTitle} className="h-8 w-8 rounded object-cover" />
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-700 font-bold block truncate leading-none">{activeRoom.listingTitle}</span>
                  <span className="text-[9px] text-primary font-semibold block mt-0.5">
                    {activeRoom.listingType === 'rent' ? `₹${activeRoom.listingPrice}/day` : `₹${activeRoom.listingPrice}`}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {activeRoom.messages.map((msg) => {
              const isMe = msg.senderId === user.id;
              
              return (
                <div key={msg.id} className={`flex gap-3 max-w-[80%] ${isMe ? 'ml-auto flex-row-reverse' : ''}`}>
                  <div className={`p-4 rounded-2xl text-xs leading-relaxed shadow-sm space-y-1.5 ${
                    isMe 
                      ? 'bg-primary text-white rounded-tr-none' 
                      : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200/50'
                  }`}>
                    {/* Message content */}
                    <p>{msg.content}</p>

                    {/* Offer Negotiations Card */}
                    {msg.offerPrice !== undefined && (
                      <div className={`p-3 rounded-xl border flex flex-col gap-2 mt-2 ${
                        isMe 
                          ? 'bg-blue-600/60 border-blue-400 text-white' 
                          : 'bg-white border-slate-200 text-slate-800'
                      }`}>
                        <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider">
                          <span>Negotiation Offer</span>
                          <span className={msg.offerStatus === 'accepted' ? 'text-emerald-500' : msg.offerStatus === 'rejected' ? 'text-red-500' : 'text-amber-500 animate-pulse'}>
                            {msg.offerStatus || 'Pending'}
                          </span>
                        </div>
                        
                        <div className="text-sm font-black">₹{msg.offerPrice}</div>
                        
                        {/* Action buttons inside the offer card (Only available to the recipient of the offer!) */}
                        {!isMe && !msg.offerStatus && (
                          <div className="grid grid-cols-2 gap-2 mt-1">
                            <button
                              onClick={() => onAcceptOffer(activeRoom.id, msg.id)}
                              className="py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] rounded"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => onRejectOffer(activeRoom.id, msg.id)}
                              className="py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] rounded"
                            >
                              Decline
                            </button>
                          </div>
                        )}

                        {msg.offerStatus === 'accepted' && (
                          <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1">
                            <CheckCircle className="h-3.5 w-3.5" />
                            <span>Offer Accepted! Coordinate handoff.</span>
                          </span>
                        )}

                        {msg.offerStatus === 'rejected' && (
                          <span className="text-[10px] font-bold text-red-500 flex items-center gap-1">
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Offer Declined. Try another counter.</span>
                          </span>
                        )}
                      </div>
                    )}

                    <span className={`block text-[9px] text-right ${isMe ? 'text-blue-200' : 'text-slate-400'}`}>
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Form / Negotiation trigger */}
          <div className="p-4 border-t border-slate-100 bg-slate-50/30 flex flex-col gap-2">
            {/* Negotiation Offer Form Box */}
            {showOfferBox && (
              <form onSubmit={handleSubmitOffer} className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm flex items-center gap-3 animate-in slide-in-from-bottom-2">
                <Tag className="h-4 w-4 text-primary shrink-0" />
                <span className="text-xs font-bold text-slate-700 whitespace-nowrap">My Offer: ₹</span>
                <input
                  type="number"
                  placeholder="Price"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  className="w-24 px-2 py-1 border border-slate-200 rounded text-xs text-slate-800"
                  required
                />
                <button type="submit" className="px-3 py-1 bg-primary text-white text-[10px] font-bold rounded">
                  Send Offer Card
                </button>
                <button type="button" onClick={() => setShowOfferBox(false)} className="text-slate-400 text-xs">
                  Cancel
                </button>
              </form>
            )}

            {/* Core Message sender */}
            <form onSubmit={handleSend} className="flex items-center gap-2">
              {activeRoom.listingType === 'rent' || activeRoom.listingType === 'sell' ? (
                <button
                  type="button"
                  onClick={() => setShowOfferBox(true)}
                  className="p-3 bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100 rounded-xl transition-all cursor-pointer flex items-center gap-1 shrink-0"
                  title="Submit dynamic pricing offer to negotiate"
                >
                  <Tag className="h-4.5 w-4.5" />
                </button>
              ) : null}

              <input
                type="text"
                placeholder="Type your message to neighbor..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-700 focus:outline-none focus:border-primary focus:bg-white transition-all"
              />

              <button
                type="submit"
                className="p-3 bg-primary hover:bg-blue-600 text-white rounded-xl transition-colors cursor-pointer"
              >
                <Send className="h-4.5 w-4.5" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 bg-white">
          <MessageSquare className="h-12 w-12 text-slate-300 mb-2 animate-bounce" />
          <span className="text-sm font-semibold text-slate-500">No chat room open</span>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">
            Open the Marketplace board, choose any product, and tap 'Chat with Owner' to negotiate handoff details!
          </p>
        </div>
      )}
    </div>
  );
}
