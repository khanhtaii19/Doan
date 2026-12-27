import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

export const validateBody = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Dữ liệu đầu vào không hợp lệ',
        errors: error.details.map((d) => ({
          field: d.path.join('.'),
          message: d.message
        }))
      });
    }

    req.body = value;
    next();
  };
};

export const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(6).max(128).required(),
  phone: Joi.string().trim().allow('').max(20).optional()
});

export const loginSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(1).required()
});

export const updateUserByAdminSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).optional(),
  phone: Joi.string().trim().allow('').max(20).optional(),
  memberLevel: Joi.string().valid('Silver', 'Gold', 'Diamond').optional(),
  isActive: Joi.boolean().optional(),
  totalSpent: Joi.number().min(0).optional()
}).min(1);

const sizePricesSchema = Joi.object({
  medium: Joi.number().min(0).required(),
  large: Joi.number().min(0).required()
});

export const createProductSchema = Joi.object({
  categoryId: Joi.string().trim().required(),
  name: Joi.string().trim().min(1).max(200).required(),
  description: Joi.string().trim().required(),
  details: Joi.string().trim().required(),
  price: Joi.number().min(0).required(),
  salePrice: Joi.number().min(0).optional(),
  costPrice: Joi.number().min(0).required(),
  stock: Joi.number().integer().min(0).required(),
  totalSold: Joi.number().integer().min(0).optional(),
  image: Joi.string().trim().required(),
  promotionText: Joi.string().trim().allow('').optional(),
  sizePrices: sizePricesSchema.optional()
});

export const updateProductSchema = Joi.object({
  categoryId: Joi.string().trim().optional(),
  name: Joi.string().trim().min(1).max(200).optional(),
  description: Joi.string().trim().optional(),
  details: Joi.string().trim().optional(),
  price: Joi.number().min(0).optional(),
  salePrice: Joi.number().min(0).allow(null).optional(),
  costPrice: Joi.number().min(0).optional(),
  stock: Joi.number().integer().min(0).optional(),
  totalSold: Joi.number().integer().min(0).optional(),
  image: Joi.string().trim().optional(),
  promotionText: Joi.string().trim().allow('').optional(),
  sizePrices: sizePricesSchema.optional()
}).min(1);

export const createOrderSchema = Joi.object({
  userId: Joi.string().trim().optional(),
  items: Joi.array()
    .items(
      Joi.object({
        productId: Joi.string().trim().required(),
        productName: Joi.string().allow('').optional(),
        productImage: Joi.string().allow('').optional(),
        size: Joi.string().valid('medium', 'large').default('medium'),
        quantity: Joi.number().integer().min(1).required(),
        price: Joi.number().min(0).optional()
      })
    )
    .min(1)
    .required(),
  totalAmount: Joi.number().min(0).optional(),
  finalAmount: Joi.number().min(0).optional(),
  couponCode: Joi.string().trim().allow('').optional(),
  customerInfo: Joi.object({
    name: Joi.string().trim().allow('').optional(),
    phone: Joi.string().trim().allow('').optional(),
    email: Joi.string().trim().allow('').optional(),
    province: Joi.string().trim().allow('').optional(),
    district: Joi.string().trim().allow('').optional(),
    ward: Joi.string().trim().allow('').optional(),
    addressDetail: Joi.string().trim().allow('').optional()
  }).optional(),
  shippingAddress: Joi.object({
    street: Joi.string().allow('').optional(),
    city: Joi.string().allow('').optional(),
    state: Joi.string().allow('').optional(),
    zipCode: Joi.string().allow('').optional(),
    country: Joi.string().allow('').optional()
  }).optional(),
  paymentMethod: Joi.string().valid('credit_card', 'cash', 'bank_transfer').required(),
  originalPaymentMethod: Joi.string().trim().optional(),
  status: Joi.string().valid('pending', 'processing', 'shipped', 'delivered', 'cancelled').optional(),
  notes: Joi.string().allow('').optional()
});

export const validateCouponSchema = Joi.object({
  code: Joi.string().trim().min(1).max(50).required(),
  subtotal: Joi.number().min(0).required()
});

export const updateOrderStatusSchema = Joi.object({
  status: Joi.string().valid('pending', 'processing', 'shipped', 'delivered', 'cancelled').required()
});

export const createBlogPostSchema = Joi.object({
  title: Joi.string().trim().min(3).max(200).required(),
  excerpt: Joi.string().trim().required(),
  content: Joi.array().items(Joi.string()).min(1).required(),
  date: Joi.date().optional(),
  category: Joi.string().trim().required(),
  image: Joi.string().trim().required(),
  author: Joi.object({
    name: Joi.string().trim().required(),
    avatar: Joi.string().trim().required(),
    readTime: Joi.string().trim().required()
  }).required(),
  tags: Joi.array().items(Joi.string()).optional()
});

export const updateBlogPostSchema = Joi.object({
  title: Joi.string().trim().min(3).max(200).optional(),
  excerpt: Joi.string().trim().optional(),
  content: Joi.array().items(Joi.string()).min(1).optional(),
  date: Joi.date().optional(),
  category: Joi.string().trim().optional(),
  image: Joi.string().trim().optional(),
  author: Joi.object({
    name: Joi.string().trim().required(),
    avatar: Joi.string().trim().required(),
    readTime: Joi.string().trim().required()
  }).optional(),
  tags: Joi.array().items(Joi.string()).optional()
}).min(1);

export const createCategorySchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).required(),
  description: Joi.string().trim().required(),
  image: Joi.string().trim().required()
});

export const updateCategorySchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).optional(),
  description: Joi.string().trim().optional(),
  image: Joi.string().trim().optional()
}).min(1);

export const createCouponSchema = Joi.object({
  code: Joi.string().trim().min(2).max(50).uppercase().required(),
  discountPercent: Joi.number().min(1).max(100).required(),
  limit: Joi.number().integer().min(1).required(),
  expiryDate: Joi.date().required(),
  isActive: Joi.boolean().optional()
});

export const updateCouponSchema = Joi.object({
  code: Joi.string().trim().min(2).max(50).uppercase().optional(),
  discountPercent: Joi.number().min(1).max(100).optional(),
  limit: Joi.number().integer().min(1).optional(),
  usedCount: Joi.number().integer().min(0).optional(),
  expiryDate: Joi.date().optional(),
  isActive: Joi.boolean().optional()
}).min(1);
