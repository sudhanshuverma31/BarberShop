import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, X } from 'lucide-react';
import { api } from '@/utils/axios';
import toast from 'react-hot-toast';

interface ReviewModalProps {
  appointmentId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({ appointmentId, onClose, onSuccess }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.length < 10) {
      toast.error('Comment must be at least 10 characters long');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/reviews', { appointmentId, rating, comment });
      toast.success('Review submitted successfully!');
      onSuccess();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-md overflow-hidden relative"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-black dark:hover:text-white">
          <X size={24} />
        </button>
        
        <div className="p-6">
          <h2 className="text-2xl font-serif mb-4">Leave a Review</h2>
          
          <form onSubmit={handleSubmit}>
            <div className="mb-6 flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="focus:outline-none"
                >
                  <Star 
                    size={32} 
                    className={`${star <= rating ? 'fill-accent text-accent' : 'text-gray-300 dark:text-gray-700'}`} 
                  />
                </button>
              ))}
            </div>
            
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Share your experience</label>
              <textarea
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded bg-transparent focus:border-accent focus:ring-1 focus:ring-accent outline-none"
                placeholder="How was your haircut? (min 10 chars)"
              ></textarea>
            </div>
            
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full py-3 bg-black dark:bg-white text-white dark:text-black font-bold rounded disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};
