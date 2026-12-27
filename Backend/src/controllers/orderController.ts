import { Response } from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order';
import Product from '../models/Product';
import Coupon from '../models/Coupon';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

const SHIPPING_FEE = 30000;

const calculateMemberLevel = (totalSpent: number): 'Silver' | 'Gold' | 'Diamond' => {
  if (totalSpent >= 10000000) return 'Diamond';
  if (totalSpent >= 3000000) return 'Gold';
  return 'Silver';
};

const getUnitPriceBySize = (product: any, size: 'medium' | 'large'): number => {
  if (product.sizePrices) {
    const sizePrice = size === 'large' ? product.sizePrices.large : product.sizePrices.medium;
    if (typeof sizePrice === 'number' && sizePrice > 0) {
      return sizePrice;
    }
  }
  return Number(product.salePrice || product.price || 0);
};

export const getOrders = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { userId } = req.query;
    const filter =
      req.role === 'admin'
        ? userId
          ? { userId: String(userId) }
          : {}
        : { userId: String(req.userId) };

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching orders', error });
  }
};

export const createOrder = async (req: AuthRequest, res: Response) => {
  const decrementedItems: { productId: string; quantity: number }[] = [];
  let appliedCouponId: string | null = null;

  const rollbackInventoryAndCoupon = async () => {
    for (const item of decrementedItems) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity, totalSold: -item.quantity }
      }).catch(() => {});
    }
    if (appliedCouponId) {
      await Coupon.findByIdAndUpdate(appliedCouponId, {
        $inc: { usedCount: -1 }
      }).catch(() => {});
    }
  };

  try {
    const {
      items,
      couponCode,
      shippingAddress,
      paymentMethod,
      notes,
      originalPaymentMethod,
    } = req.body;

    // Ưu tiên userId lấy từ JWT nếu đã đăng nhập; nếu khách vãng lai thì dùng 'guest'
    const resolvedUserId = req.userId ? String(req.userId) : 'guest';

    // 1. Tra cứu sản phẩm từ DB, tự tính đơn giá & trừ tồn kho atomic
    const normalizedItems: {
      productId: string;
      productName: string;
      productImage: string;
      size: 'medium' | 'large';
      quantity: number;
      price: number;
    }[] = [];

    let subtotal = 0;

    for (const rawItem of items) {
      const productId = String(rawItem.productId);
      const quantity = Number(rawItem.quantity);
      const size: 'medium' | 'large' = rawItem.size === 'large' ? 'large' : 'medium';

      if (!mongoose.Types.ObjectId.isValid(productId)) {
        await rollbackInventoryAndCoupon();
        return res.status(400).json({
          success: false,
          message: `Mã sản phẩm không hợp lệ: ${productId}`
        });
      }

      const updatedProduct = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity, totalSold: quantity } },
        { new: true }
      );

      if (!updatedProduct) {
        const exists = await Product.findById(productId);
        await rollbackInventoryAndCoupon();
        if (!exists) {
          return res.status(404).json({
            success: false,
            message: `Không tìm thấy sản phẩm: ${productId}`
          });
        }
        return res.status(400).json({
          success: false,
          message: `Sản phẩm "${exists.name}" chỉ còn ${exists.stock} phần, không đủ số lượng yêu cầu (${quantity})`
        });
      }

      decrementedItems.push({ productId, quantity });

      const unitPrice = getUnitPriceBySize(updatedProduct, size);
      subtotal += unitPrice * quantity;

      normalizedItems.push({
        productId: String(updatedProduct._id),
        productName: updatedProduct.name,
        productImage: updatedProduct.image,
        size,
        quantity,
        price: unitPrice
      });
    }

    // 2. Xác thực & áp dụng coupon ở server (nếu có)
    let discountAmount = 0;
    let normalizedCouponCode: string | undefined;

    if (typeof couponCode === 'string' && couponCode.trim().length > 0) {
      const candidateCode = couponCode.trim().toUpperCase();
      const coupon = await Coupon.findOneAndUpdate(
        {
          code: candidateCode,
          isActive: true,
          expiryDate: { $gte: new Date() },
          $expr: { $lt: ['$usedCount', '$limit'] }
        },
        { $inc: { usedCount: 1 } },
        { new: true }
      );

      if (!coupon) {
        await rollbackInventoryAndCoupon();
        return res.status(400).json({
          success: false,
          message: `Mã giảm giá "${candidateCode}" không hợp lệ, đã hết hạn hoặc đã hết lượt sử dụng`
        });
      }

      appliedCouponId = String(coupon._id);
      normalizedCouponCode = coupon.code;
      discountAmount = Math.round(subtotal * (coupon.discountPercent / 100));
    }

    const totalAmount = subtotal + SHIPPING_FEE;
    const finalAmount = Math.max(0, totalAmount - discountAmount);

    // ── customerInfo: lấy trực tiếp từ body, fallback parse từ notes ──
    let customerInfo = req.body.customerInfo;
    if (!customerInfo || !customerInfo.name) {
      try {
        const parsed = JSON.parse(notes || '{}');
        if (parsed.customerInfo) customerInfo = parsed.customerInfo;
      } catch { /* notes không phải JSON */ }
    }

    const order = new Order({
      userId: resolvedUserId,
      items: normalizedItems,
      totalAmount,
      discountAmount,
      finalAmount,
      couponCode: normalizedCouponCode,
      shippingAddress,
      paymentMethod,
      status: 'processing',
      notes,
      originalPaymentMethod,
      customerInfo: {
        name:          customerInfo?.name          ?? '',
        phone:         customerInfo?.phone         ?? '',
        email:         customerInfo?.email         ?? '',
        province:      customerInfo?.province      ?? '',
        district:      customerInfo?.district      ?? '',
        ward:          customerInfo?.ward          ?? '',
        addressDetail: customerInfo?.addressDetail ?? '',
      },
    });

    await order.save();

    res.status(201).json({
      success: true,
      data: order,
      message: 'Order created successfully'
    });
  } catch (error) {
    await rollbackInventoryAndCoupon();
    console.error('❌ createOrder error:', error);
    res.status(400).json({ success: false, message: 'Error creating order', error });
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { status: newStatus } = req.body;
    const existingOrder = await Order.findById(req.params.id);

    if (!existingOrder) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const previousStatus = existingOrder.status;

    if (previousStatus === 'cancelled' && newStatus !== 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Không thể khôi phục đơn hàng đã hủy'
      });
    }

    if (previousStatus === newStatus) {
      return res.json({
        success: true,
        data: existingOrder,
        message: 'Order status unchanged'
      });
    }

    existingOrder.status = newStatus;
    await existingOrder.save();

    // Hoàn tồn kho khi chuyển sang cancelled
    if (newStatus === 'cancelled' && previousStatus !== 'cancelled') {
      for (const item of existingOrder.items) {
        if (mongoose.Types.ObjectId.isValid(item.productId)) {
          const product = await Product.findById(item.productId);
          if (product) {
            product.stock = Math.max(0, (product.stock || 0) + item.quantity);
            product.totalSold = Math.max(0, (product.totalSold || 0) - item.quantity);
            await product.save();
          }
        }
      }
    }

    // Cộng chi tiêu tích lũy & tự động nâng hạng thành viên khi chuyển sang delivered
    if (
      newStatus === 'delivered' &&
      previousStatus !== 'delivered' &&
      existingOrder.userId &&
      existingOrder.userId !== 'guest' &&
      mongoose.Types.ObjectId.isValid(existingOrder.userId)
    ) {
      const user = await User.findById(existingOrder.userId);
      if (user) {
        const orderAmount = Number(existingOrder.finalAmount ?? existingOrder.totalAmount ?? 0);
        const nextTotalSpent = Math.max(0, (user.totalSpent || 0) + orderAmount);
        user.totalSpent = nextTotalSpent;
        user.memberLevel = calculateMemberLevel(nextTotalSpent);
        await user.save();
      }
    }

    res.json({ success: true, data: existingOrder, message: 'Order status updated successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Error updating order', error });
  }
};
