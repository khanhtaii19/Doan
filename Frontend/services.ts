const rawApiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const normalizedApiBase = rawApiBase.replace(/\/+$/, '');
const API_BASE = normalizedApiBase.endsWith('/api')
  ? normalizedApiBase
  : `${normalizedApiBase}/api`;

export const getToken = () => localStorage.getItem('shop_token');

const authHeaders = () => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {})
});

const handleResponse = async (res: Response) => {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || `HTTP ${res.status}`);
  }
  return data;
};

export const api = {
  login: async (email: string, password: string) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return handleResponse(res);
  },

  register: async (name: string, email: string, password: string) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    return handleResponse(res);
  },

  getMe: async () => {
    const res = await fetch(`${API_BASE}/auth/me`, { headers: authHeaders() });
    return handleResponse(res);
  },

  getUsers: async () => {
    const res = await fetch(`${API_BASE}/auth/users`, { headers: authHeaders() });
    const data = await handleResponse(res);
    return data.data.map((u: any) => ({
      ...u,
      id: u._id || u.id,
      joinedAt: u.joinedAt || u.createdAt
    }));
  },

  updateUser: async (id: string, payload: any) => {
    const res = await fetch(`${API_BASE}/auth/users/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await handleResponse(res);
    return {
      ...data.data,
      id: data.data._id || data.data.id,
      joinedAt: data.data.joinedAt || data.data.createdAt
    };
  },

  getProducts: async () => {
    const res = await fetch(`${API_BASE}/products`);
    const data = await handleResponse(res);
    return data.data.map((p: any) => ({ ...p, id: p._id || p.id }));
  },

  createProduct: async (product: any) => {
    const { id, _id, ...createPayload } = product || {};
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(createPayload)
    });
    const data = await handleResponse(res);
    return { ...data.data, id: data.data._id || data.data.id };
  },

  updateProduct: async (product: any) => {
    const { id, _id, ...updatePayload } = product || {};
    const res = await fetch(`${API_BASE}/products/${product.id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(updatePayload)
    });
    const data = await handleResponse(res);
    return { ...data.data, id: data.data._id || data.data.id };
  },

  deleteProduct: async (id: string) => {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    return handleResponse(res);
  },

  getCategories: async () => {
    const res = await fetch(`${API_BASE}/categories`);
    const data = await handleResponse(res);
    return data.data.map((c: any) => ({ ...c, id: c._id || c.id }));
  },

  getCoupons: async () => {
    const res = await fetch(`${API_BASE}/coupons`);
    const data = await handleResponse(res);
    return data.data.map((c: any) => ({
      ...c,
      id: c._id || c.id,
      expiryDate: c.expiryDate?.split('T')[0] ?? c.expiryDate
    }));
  },

  getAllCouponsAdmin: async () => {
    const res = await fetch(`${API_BASE}/coupons/all`, { headers: authHeaders() });
    const data = await handleResponse(res);
    return data.data.map((c: any) => ({
      ...c,
      id: c._id || c.id,
      expiryDate: c.expiryDate?.split('T')[0] ?? c.expiryDate
    }));
  },

  createCoupon: async (payload: any) => {
    const res = await fetch(`${API_BASE}/coupons`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await handleResponse(res);
    return {
      ...data.data,
      id: data.data._id || data.data.id,
      expiryDate: data.data.expiryDate?.split('T')[0] ?? data.data.expiryDate
    };
  },

  updateCoupon: async (id: string, payload: any) => {
    const res = await fetch(`${API_BASE}/coupons/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await handleResponse(res);
    return {
      ...data.data,
      id: data.data._id || data.data.id,
      expiryDate: data.data.expiryDate?.split('T')[0] ?? data.data.expiryDate
    };
  },

  deleteCoupon: async (id: string) => {
    const res = await fetch(`${API_BASE}/coupons/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    return handleResponse(res);
  },

  createCategory: async (payload: any) => {
    const res = await fetch(`${API_BASE}/categories`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await handleResponse(res);
    return { ...data.data, id: data.data._id || data.data.id };
  },

  updateCategory: async (id: string, payload: any) => {
    const res = await fetch(`${API_BASE}/categories/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await handleResponse(res);
    return { ...data.data, id: data.data._id || data.data.id };
  },

  deleteCategory: async (id: string) => {
    const res = await fetch(`${API_BASE}/categories/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    return handleResponse(res);
  },

  createBlogPost: async (payload: any) => {
    const res = await fetch(`${API_BASE}/blog`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await handleResponse(res);
    return {
      ...data.data,
      id: data.data._id || data.data.id,
      date: data.data.date?.split('T')[0] ?? data.data.date
    };
  },

  updateBlogPost: async (id: string, payload: any) => {
    const res = await fetch(`${API_BASE}/blog/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await handleResponse(res);
    return {
      ...data.data,
      id: data.data._id || data.data.id,
      date: data.data.date?.split('T')[0] ?? data.data.date
    };
  },

  deleteBlogPost: async (id: string) => {
    const res = await fetch(`${API_BASE}/blog/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    return handleResponse(res);
  },

  validateCoupon: async (code: string, subtotal: number) => {
    const res = await fetch(`${API_BASE}/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, subtotal })
    });
    const data = await handleResponse(res);
    return data.data as {
      code: string;
      discountPercent: number;
      discountAmount: number;
    };
  },

  getOrders: async (userId?: string) => {
    const url = userId
      ? `${API_BASE}/orders?userId=${userId}`
      : `${API_BASE}/orders`;
    const res = await fetch(url, { headers: authHeaders() });
    const data = await handleResponse(res);
    // Trả về raw data để App.tsx dùng mapDbOrderToFrontend
    return data.data;
  },

  createOrder: async (order: any) => {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(order)
    });
    const data = await handleResponse(res);
    // Trả về raw data từ DB (có _id, createdAt, customerInfo đầy đủ)
    return data.data;
  },

  updateOrderStatus: async (orderId: string, status: string) => {
    const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ status })
    });
    const data = await handleResponse(res);
    return { ...data.data, id: data.data._id || data.data.id };
  },

  getBlogPosts: async () => {
    const res = await fetch(`${API_BASE}/blog`);
    const data = await handleResponse(res);
    return data.data.map((p: any) => ({
      ...p,
      id: p._id || p.id,
      date: p.date?.split('T')[0] ?? p.date
    }));
  },

  getChatMessages: async (withUserId?: string) => {
    const query = withUserId ? `?withUserId=${encodeURIComponent(withUserId)}` : '';
    const res = await fetch(`${API_BASE}/chat/messages${query}`, { headers: authHeaders() });
    const data = await handleResponse(res);
    return {
      messages: (data.data || []).map((m: any) => ({
        ...m,
        id: m._id || m.id
      })),
      peerUser: data.peerUser || null
    };
  },

  sendChatMessage: async (text: string, toUserId?: string) => {
    const res = await fetch(`${API_BASE}/chat/messages`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ text, toUserId })
    });
    const data = await handleResponse(res);
    return {
      ...data.data,
      id: data.data._id || data.data.id
    };
  },

  getChatConversations: async () => {
    const res = await fetch(`${API_BASE}/chat/conversations`, { headers: authHeaders() });
    const data = await handleResponse(res);
    return (data.data || []).map((c: any) => ({
      ...c,
      lastMessage: {
        ...c.lastMessage,
        id: c.lastMessage?._id || c.lastMessage?.id
      },
      peerUser: {
        ...c.peerUser,
        id: c.peerUser?._id || c.peerUser?.id
      }
    }));
  }
};
