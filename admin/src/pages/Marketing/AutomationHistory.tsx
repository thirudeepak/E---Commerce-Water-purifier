import React, { useState, useEffect } from 'react';
import {
  Megaphone,
  Calendar,
  Instagram,
  Sparkles,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  Play,
  AlertCircle
} from 'lucide-react';
import api from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';

interface MarketingPost {
  id: number;
  product_id: number;
  caption: string;
  hashtags?: string;
  image_url: string;
  published_at?: string;
  created_at: string;
  status: string;
  platform_post_id?: string;
  error_message?: string;
  product?: {
    id: number;
    name: string;
    sku: string;
    retail_price: number | string;
    brand?: { name: string };
    category?: { name: string };
  };
}

export const AutomationHistory: React.FC = () => {
  const [posts, setPosts] = useState<MarketingPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);
  const [selectedPost, setSelectedPost] = useState<MarketingPost | null>(null);
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/marketing/posts');
      if (res.data?.success) {
        setPosts(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load marketing posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleManualTrigger = async () => {
    try {
      setTriggering(true);
      setStatusMessage(null);
      const res = await api.post('/admin/marketing/trigger');
      if (res.data?.success) {
        setStatusMessage({
          type: 'success',
          text: `Successfully generated and published promotional post for "${res.data.data?.product?.name || 'Water Purifier'}"!`
        });
        fetchPosts();
      }
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to trigger marketing automation cycle.'
      });
    } finally {
      setTriggering(false);
    }
  };

  const handleCopyCaption = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header with Live Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Instagram Marketing Automation</h3>
          <p className="text-xs text-slate-500">Autonomous daily social media promotional publishing via n8n & Meta Graph API</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-purple-50 to-pink-50 text-pink-700 border border-pink-200 rounded-xl text-xs font-semibold">
            <Instagram className="w-4 h-4" />
            <span>Meta Graph API</span>
          </div>

          <button
            onClick={handleManualTrigger}
            disabled={triggering}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-200 transition-all disabled:opacity-60"
          >
            {triggering ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Generating & Publishing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Run Automation Now</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Alert Notification */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl text-xs font-medium flex items-center justify-between ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button onClick={() => setStatusMessage(null)} className="font-bold underline ml-4">
            Dismiss
          </button>
        </div>
      )}

      {/* Architecture Specs KPI Cards */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-4 shadow-sm">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Schedule</p>
          <p className="text-base font-bold text-slate-900 mt-1">1 Post / Day</p>
          <p className="text-xs text-slate-400 mt-0.5">Automated at 10:00 AM</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Copywriting Engine</p>
          <p className="text-base font-bold text-slate-900 mt-1">Gemini / Groq LLM</p>
          <p className="text-xs text-slate-400 mt-0.5">Product benefits + emojis</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Creative CDN</p>
          <p className="text-base font-bold text-slate-900 mt-1">Cloudinary High-Res</p>
          <p className="text-xs text-slate-400 mt-0.5">1080x1080 Square Format</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Published</p>
          <p className="text-base font-bold text-purple-600 mt-1">{posts.length} Posts</p>
          <p className="text-xs text-slate-400 mt-0.5">Instagram Business Feed</p>
        </div>
      </div>

      {/* Posts Stream */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-purple-600" />
            <h4 className="text-base font-bold text-slate-900">Published Marketing Campaigns</h4>
          </div>
          <button
            onClick={fetchPosts}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <RefreshCw className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-2" />
            <p className="text-xs text-slate-500">Loading published promotional campaigns...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-3 border border-purple-100">
              <Megaphone className="w-7 h-7" />
            </div>
            <h4 className="text-base font-bold text-slate-900">No Posts Published Yet</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
              Click "Run Automation Now" above or let the scheduled n8n workflow trigger at 10:00 AM.
            </p>
            <button
              onClick={handleManualTrigger}
              disabled={triggering}
              className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-700 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate First Promotional Post</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {posts.map((post) => (
              <div key={post.id} className="p-5 sm:p-6 hover:bg-slate-50/60 transition-colors flex flex-col md:flex-row gap-5">
                {/* Media Creative Thumbnail */}
                <div className="w-full md:w-44 h-44 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 relative group">
                  <img
                    src={post.image_url}
                    alt={post.product?.name || 'Marketing creative'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <a
                    href={post.image_url}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>View Image</span>
                  </a>
                </div>

                {/* Post Content & Metadata */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-100">
                          {post.product?.brand?.name || 'AquaPure'}
                        </span>
                        <h5 className="text-sm font-bold text-slate-900">
                          {post.product?.name || `Product #${post.product_id}`}
                        </h5>
                      </div>
                      <StatusBadge status={post.status} />
                    </div>

                    {/* Caption Preview */}
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed whitespace-pre-line mb-3 font-normal">
                      {post.caption}
                    </p>

                    {post.hashtags && (
                      <p className="text-[11px] text-indigo-600 font-medium line-clamp-1 mb-3">
                        {post.hashtags}
                      </p>
                    )}
                  </div>

                  {/* Footer Stats & Actions */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(post.published_at || post.created_at).toLocaleDateString()}</span>
                      </div>
                      {post.platform_post_id && (
                        <span className="font-mono text-[11px] text-slate-500">
                          ID: {post.platform_post_id}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopyCaption(`${post.caption}\n\n${post.hashtags || ''}`)}
                        className="flex items-center gap-1 text-slate-600 hover:text-slate-900 font-semibold px-2.5 py-1 rounded-lg hover:bg-slate-100 transition-colors"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? 'Copied' : 'Copy Text'}</span>
                      </button>

                      <button
                        onClick={() => setSelectedPost(post)}
                        className="text-purple-600 hover:text-purple-700 font-semibold px-2.5 py-1 rounded-lg hover:bg-purple-50 transition-colors"
                      >
                        View Full Details →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Post Details Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div>
                <h4 className="text-base font-bold text-slate-900">Campaign Post Preview</h4>
                <p className="text-xs text-slate-500">Published to Instagram Feed via Meta Graph API</p>
              </div>
              <button
                onClick={() => setSelectedPost(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="w-full h-72 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                <img
                  src={selectedPost.image_url}
                  alt="Post creative"
                  className="w-full h-full object-contain bg-slate-900"
                />
              </div>

              <div>
                <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Product</h5>
                <p className="text-sm font-semibold text-slate-900">
                  {selectedPost.product?.name} ({selectedPost.product?.sku})
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider">AI Generated Caption</h5>
                  <button
                    onClick={() => handleCopyCaption(`${selectedPost.caption}\n\n${selectedPost.hashtags || ''}`)}
                    className="text-xs text-purple-600 font-semibold flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy All</span>
                  </button>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800 whitespace-pre-line leading-relaxed font-sans">
                  {selectedPost.caption}
                  {selectedPost.hashtags && (
                    <div className="mt-3 pt-3 border-t border-slate-200 text-indigo-600 font-medium">
                      {selectedPost.hashtags}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => setSelectedPost(null)}
                  className="px-5 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
