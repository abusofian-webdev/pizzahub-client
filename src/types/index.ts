export type UserRole = "customer" | "vendor" | "admin";
export type SubscriptionPlan = "free" | "premium";
export type ItemStatus = "pending" | "approved" | "rejected" | "inactive";
export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  isBlocked?: boolean;
  businessName?: string;
  subscriptionPlan?: SubscriptionPlan;
  subscriptionExpiresAt?: string;
  createdAt?: string;
}

export interface Review {
  _id?: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface MenuItem {
  _id: string;
  vendorId: string | User;
  itemName: string;
  category:
    | "Classic Pizzas"
    | "Vegetarian Pizzas"
    | "Meat Lovers"
    | "Specialty / Gourmet Pizzas"
    | "Sides & Appetizers"
    | "Beverages & Desserts";
  description: string;
  price: number;
  location: string;
  images: string[];
  status: ItemStatus;
  reviews?: Review[];
  averageRating?: number;
  createdAt: string;
}

export interface Order {
  _id: string;
  itemId: MenuItem | string;
  vendorId: User | string;
  customerId: User | string;
  deliveryDate: string;
  deliveryAddress: string;
  message?: string;
  status: OrderStatus;
  createdAt: string;
}

export interface Transaction {
  _id: string;
  vendorId: User | string;
  plan: SubscriptionPlan;
  amount: number;
  currency: string;
  stripeSessionId: string;
  stripeSubscriptionId?: string;
  status: "paid" | "pending" | "failed";
  createdAt: string;
}