import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Store, Plus, MapPin, Tag, Search, Check, Trash2, MessageCircle, X } from 'lucide-react';

const CATEGORIES = ['All', 'Electronics', 'Cameras', 'Accessories', 'Vehicles', 'Fashion', 'Home'];

const SAMPLE_MARKET_PHOTOS = [
  'https://images.unsplash.com/photo-1591337676887-a217a6970a8a?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop&q=80'
];

export const MarketplaceTab: React.FC = () => {
  const { 
    marketplaceItems, 
    currentUser, 
    addMarketplaceItem, 
    toggleMarketplaceSold, 
    deleteMarketplaceItem, 
    startChatWithUser,
    t 
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);

  // Form states for selling
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('Dhaka, Bangladesh');
  const [category, setCategory] = useState('Electronics');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(SAMPLE_MARKET_PHOTOS[0]);

  const filteredItems = marketplaceItems.filter(item => {
    const matchCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchQuery = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                       item.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQuery;
  });

  const handleSellSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !price || !imageUrl) return;

    addMarketplaceItem({
      title: title.trim(),
      price: Number(price),
      currency: '৳',
      location: location.trim(),
      category,
      description: description.trim(),
      imageUrl
    });

    setTitle('');
    setPrice('');
    setDescription('');
    setIsSellModalOpen(false);
  };

  return (
    <div className="w-full bg-white dark:bg-[#242526] divide-y divide-gray-200 dark:divide-gray-700/80">
      {/* Header & Controls */}
      <div className="p-3.5 bg-white dark:bg-[#242526] space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
            <Store size={18} className="text-[#1877F2]" />
            মার্কেটপ্লেস (Marketplace)
          </h2>
          <button
            onClick={() => setIsSellModalOpen(true)}
            className="px-3 py-1.5 bg-[#1877F2] hover:bg-blue-600 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs active:scale-95 transition-all"
          >
            <Plus size={15} />
            <span>{t('sellItem')}</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Marketplace in your city..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-hidden"
          />
        </div>

        {/* Category Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#1877F2] text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Items Grid */}
      <div className="p-3">
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {filteredItems.map((item) => {
              const isOwner = currentUser.id === item.sellerId || currentUser.role === 'admin';

              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-[#242526] rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 shadow-2xs flex flex-col justify-between"
                >
                  {/* Photo with status badge */}
                  <div className="relative aspect-square w-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${item.isSold ? 'grayscale opacity-60' : ''}`}
                    />
                    {item.isSold && (
                      <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                        {t('sold')}
                      </span>
                    )}
                    <span className="absolute bottom-2 left-2 bg-black/75 text-white font-extrabold text-xs px-2 py-1 rounded backdrop-blur-xs">
                      {item.currency}{item.price.toLocaleString()}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="p-2.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                        <MapPin size={11} className="shrink-0" />
                        <span className="truncate">{item.location}</span>
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="mt-3 pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center gap-1.5">
                      {isOwner ? (
                        <div className="w-full flex items-center gap-1">
                          <button
                            onClick={() => toggleMarketplaceSold(item.id)}
                            className={`flex-1 py-1 rounded text-[11px] font-semibold flex items-center justify-center gap-1 ${
                              item.isSold
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                            }`}
                          >
                            <Check size={12} /> {item.isSold ? 'Available' : 'Sold'}
                          </button>
                          <button
                            onClick={() => {
                              deleteMarketplaceItem(item.id);
                            }}
                            className="p-1 text-gray-400 hover:text-red-500 rounded"
                            title="Delete Listing"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => startChatWithUser(item.sellerId)}
                          className="w-full py-1.5 bg-[#1877F2] hover:bg-blue-600 text-white rounded text-xs font-bold flex items-center justify-center gap-1 shadow-2xs"
                        >
                          <MessageCircle size={13} /> মেসেজ
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-gray-400">
            কোনো প্রোডাক্ট পাওয়া যায়নি।
          </div>
        )}
      </div>

      {/* Sell Item Modal */}
      {isSellModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-[#242526] rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
                <Tag size={18} className="text-[#1877F2]" />
                {t('sellItem')} on Marketplace
              </h3>
              <button
                onClick={() => setIsSellModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 flex items-center justify-center text-gray-600 dark:text-gray-300"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSellSubmit} className="p-4 space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">{t('title')}</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. iPhone 13 Pro 128GB"
                  className="w-full mt-1 px-3 py-1.5 text-xs rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">{t('price')} (৳ BDT)</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g. 45000"
                    className="w-full mt-1 px-3 py-1.5 text-xs rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">{t('category')}</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full mt-1 px-3 py-1.5 text-xs rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                  >
                    {CATEGORIES.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">{t('location')}</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Dhanmondi, Dhaka"
                  className="w-full mt-1 px-3 py-1.5 text-xs rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Choose Image</label>
                <div className="flex gap-2 overflow-x-auto py-1">
                  {SAMPLE_MARKET_PHOTOS.map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt="Sample"
                      referrerPolicy="no-referrer"
                      onClick={() => setImageUrl(url)}
                      className={`w-12 h-12 rounded object-cover cursor-pointer border-2 ${
                        imageUrl === url ? 'border-blue-500 scale-105' : 'border-transparent opacity-70'
                      }`}
                    />
                  ))}
                </div>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Or paste direct image URL"
                  className="w-full mt-1 px-3 py-1.5 text-xs rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">{t('description')}</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Condition, warranty, inclusions..."
                  rows={2}
                  className="w-full mt-1 px-3 py-1.5 text-xs rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-hidden"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#1877F2] hover:bg-blue-600 text-white font-bold text-xs rounded-lg shadow-sm"
              >
                Publish Listing
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
