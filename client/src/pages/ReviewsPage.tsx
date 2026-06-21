import React, { useEffect, useState } from 'react';
import { api } from '../utils/axios';
import { Star } from 'lucide-react';

export const ReviewsPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    api.get('/reviews/stats').then(res => setStats(res.data.stats)).catch(err => console.error(err));
  }, []);

  useEffect(() => {
    api.get(`/reviews?page=${page}`).then(res => {
      setReviews(res.data.reviews);
      setTotalPages(res.data.totalPages);
    }).catch(err => console.error(err));
  }, [page]);

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 bg-background-light dark:bg-background-dark">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-serif text-center mb-12">Client Experiences</h1>
        
        {stats && (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-8 mb-12 flex flex-col md:flex-row items-center gap-12 border border-gray-100 dark:border-gray-800">
            <div className="text-center md:w-1/3">
              <div className="text-6xl font-bold font-serif mb-2">{stats.averageRating.toFixed(1)}</div>
              <div className="flex justify-center gap-1 mb-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <Star key={star} size={24} className={star <= Math.round(stats.averageRating) ? 'fill-accent text-accent' : 'text-gray-300'} />
                ))}
              </div>
              <p className="text-gray-500">Based on {stats.totalReviews} reviews</p>
            </div>
            
            <div className="w-full md:w-2/3 space-y-3">
              {[5, 4, 3, 2, 1].map(star => {
                const count = stats.distribution[star] || 0;
                const percentage = stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0;
                return (
                  <div key={star} className="flex items-center gap-4">
                    <span className="flex items-center gap-1 w-8 text-sm"><Star size={12} className="fill-current"/>{star}</span>
                    <div className="flex-1 h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-accent rounded-full" style={{ width: `${percentage}%` }}></div>
                    </div>
                    <span className="w-8 text-right text-sm text-gray-500">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map(review => (
            <div key={review._id} className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow border border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-black text-white dark:bg-white dark:text-black rounded-full flex items-center justify-center font-bold font-serif">
                  {review.userId?.name?.charAt(0) || 'U'}
                </div>
                <div>
                  <h4 className="font-bold">{review.userId?.name || 'Anonymous'}</h4>
                  <div className="flex text-accent">
                    {[1,2,3,4,5].map(s => <Star key={s} size={14} className={s <= review.rating ? 'fill-current' : 'text-gray-300 dark:text-gray-700'} />)}
                  </div>
                </div>
                <span className="ml-auto text-sm text-gray-400">{new Date(review.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="text-gray-600 dark:text-gray-300">"{review.comment}"</p>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-12">
            {[...Array(totalPages)].map((_, i) => (
              <button 
                key={i} 
                onClick={() => setPage(i + 1)}
                className={`w-10 h-10 rounded flex items-center justify-center font-bold ${page === i + 1 ? 'bg-accent text-black' : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-accent'}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
