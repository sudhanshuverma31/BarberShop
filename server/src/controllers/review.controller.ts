import { Request, Response } from 'express';
import { Review } from '../models/Review.model';
import { Appointment } from '../models/Appointment.model';

export const createReview = async (req: Request, res: Response) => {
  try {
    const { appointmentId, rating, comment } = req.body;
    
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (appointment.userId.toString() !== req.user?.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    if (appointment.status !== 'completed') {
      return res.status(400).json({ success: false, message: 'Can only review completed appointments' });
    }

    try {
      const review = await Review.create({
        userId: req.user.id,
        appointmentId,
        rating,
        comment
      });
      res.status(201).json({ success: true, review });
    } catch (err: any) {
      if (err.code === 11000) {
        return res.status(400).json({ success: false, message: 'Review already exists for this appointment' });
      }
      throw err;
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getReviews = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const ratingFilter = req.query.rating ? { rating: parseInt(req.query.rating as string) } : {};

    const reviews = await Review.find({ isVisible: true, ...ratingFilter })
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Review.countDocuments({ isVisible: true, ...ratingFilter });

    res.status(200).json({
      success: true,
      reviews,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getReviewStats = async (req: Request, res: Response) => {
  try {
    const stats = await Review.aggregate([
      { $match: { isVisible: true } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
        }
      }
    ]);

    const distribution = await Review.aggregate([
      { $match: { isVisible: true } },
      {
        $group: {
          _id: '$rating',
          count: { $sum: 1 }
        }
      }
    ]);

    let distObj: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    distribution.forEach(d => {
      distObj[d._id] = d.count;
    });

    res.status(200).json({
      success: true,
      stats: {
        averageRating: stats[0]?.averageRating || 0,
        totalReviews: stats[0]?.totalReviews || 0,
        distribution: distObj
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const hideReview = async (req: Request, res: Response) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });

    review.isVisible = false;
    await review.save();

    res.status(200).json({ success: true, message: 'Review hidden successfully' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
