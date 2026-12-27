import { Request, Response } from 'express';
import Coupon from '../models/Coupon';

export const getCoupons = async (_req: Request, res: Response) => {
  try {
    const coupons = await Coupon.find({ isActive: true });
    res.json({
      success: true,
      data: coupons
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching coupons',
      error
    });
  }
};

export const getAllCouponsAdmin = async (_req: Request, res: Response) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      data: coupons
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching all coupons',
      error
    });
  }
};

export const createCoupon = async (req: Request, res: Response) => {
  try {
    const code = String(req.body.code || '').trim().toUpperCase();
    const existing = await Coupon.findOne({ code });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Mã giảm giá đã tồn tại'
      });
    }

    const coupon = new Coupon({ ...req.body, code });
    await coupon.save();
    res.status(201).json({
      success: true,
      data: coupon,
      message: 'Coupon created successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error creating coupon',
      error
    });
  }
};

export const updateCoupon = async (req: Request, res: Response) => {
  try {
    const updatePayload = { ...req.body };
    if (typeof updatePayload.code === 'string') {
      updatePayload.code = updatePayload.code.trim().toUpperCase();
    }

    const coupon = await Coupon.findByIdAndUpdate(req.params.id, updatePayload, {
      new: true,
      runValidators: true
    });
    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }
    res.json({
      success: true,
      data: coupon,
      message: 'Coupon updated successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error updating coupon',
      error
    });
  }
};

export const deleteCoupon = async (req: Request, res: Response) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found'
      });
    }
    res.json({
      success: true,
      message: 'Coupon deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting coupon',
      error
    });
  }
};

export const validateCoupon = async (req: Request, res: Response) => {
  try {
    const normalizedCode = String(req.body.code || '').trim().toUpperCase();
    const subtotal = Number(req.body.subtotal || 0);

    const coupon = await Coupon.findOne({ code: normalizedCode });
    if (!coupon || !coupon.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Mã giảm giá không tồn tại hoặc đã bị vô hiệu hóa'
      });
    }

    if (coupon.expiryDate.getTime() < Date.now()) {
      return res.status(400).json({
        success: false,
        message: 'Mã giảm giá đã hết hạn'
      });
    }

    if (coupon.usedCount >= coupon.limit) {
      return res.status(400).json({
        success: false,
        message: 'Mã giảm giá đã hết lượt sử dụng'
      });
    }

    const discountAmount = Math.round(subtotal * (coupon.discountPercent / 100));

    return res.json({
      success: true,
      data: {
        code: coupon.code,
        discountPercent: coupon.discountPercent,
        discountAmount
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Không thể kiểm tra mã giảm giá',
      error
    });
  }
};
