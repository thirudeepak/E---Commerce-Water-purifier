import { sequelize } from '../config/database.js';
import { User } from './User.js';
import { DealerProfile } from './DealerProfile.js';
import { DealerDocument } from './DealerDocument.js';
import { Category } from './Category.js';
import { Brand } from './Brand.js';
import { Product } from './Product.js';
import { ProductImage } from './ProductImage.js';
import { ProductAttribute } from './ProductAttribute.js';
import { Cart } from './Cart.js';
import { CartItem } from './CartItem.js';
import { Wishlist } from './Wishlist.js';
import { Address } from './Address.js';
import { Order } from './Order.js';
import { OrderItem } from './OrderItem.js';
import { OrderStatusHistory } from './OrderStatusHistory.js';
import { Payment } from './Payment.js';
import { ServiceType } from './ServiceType.js';
import { ServiceBooking } from './ServiceBooking.js';
import { ServiceStatusHistory } from './ServiceStatusHistory.js';
import { ServiceAssignment } from './ServiceAssignment.js';
import { DeviceToken } from './DeviceToken.js';
import { Notification } from './Notification.js';
import { MarketingPost } from './MarketingPost.js';

let associationsInitialized = false;

/**
 * Initializes all Sequelize model associations.
 * Idempotent: Can be safely invoked multiple times without creating duplicate associations.
 */
export function setupAssociations() {
  if (associationsInitialized) {
    return;
  }

  // 1. User & Dealer Profiles
  User.hasOne(DealerProfile, { foreignKey: 'user_id', as: 'dealer_profile', onDelete: 'CASCADE' });
  DealerProfile.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

  // 2. Dealer Profile & Documents
  DealerProfile.hasMany(DealerDocument, { foreignKey: 'dealer_id', as: 'documents', onDelete: 'CASCADE' });
  DealerDocument.belongsTo(DealerProfile, { foreignKey: 'dealer_id', as: 'dealer' });

  // 3. Category & Product
  Category.hasMany(Product, { foreignKey: 'category_id', as: 'products', onDelete: 'RESTRICT' });
  Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

  // 4. Brand & Product
  Brand.hasMany(Product, { foreignKey: 'brand_id', as: 'products', onDelete: 'SET NULL' });
  Product.belongsTo(Brand, { foreignKey: 'brand_id', as: 'brand' });

  // 5. Product & Product Images
  Product.hasMany(ProductImage, { foreignKey: 'product_id', as: 'images', onDelete: 'CASCADE' });
  ProductImage.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

  // 6. Product & Product Attributes
  Product.hasMany(ProductAttribute, { foreignKey: 'product_id', as: 'attributes', onDelete: 'CASCADE' });
  ProductAttribute.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

  // 7. User & Cart
  User.hasOne(Cart, { foreignKey: 'user_id', as: 'cart', onDelete: 'CASCADE' });
  Cart.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

  // 8. Cart & Cart Items
  Cart.hasMany(CartItem, { foreignKey: 'cart_id', as: 'items', onDelete: 'CASCADE' });
  CartItem.belongsTo(Cart, { foreignKey: 'cart_id', as: 'cart' });
  CartItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
  Product.hasMany(CartItem, { foreignKey: 'product_id', as: 'cart_items' });

  // 9. User & Wishlist
  User.hasMany(Wishlist, { foreignKey: 'user_id', as: 'wishlist', onDelete: 'CASCADE' });
  Wishlist.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  Wishlist.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
  Product.hasMany(Wishlist, { foreignKey: 'product_id', as: 'wishlist_entries' });

  // 10. User & Addresses
  User.hasMany(Address, { foreignKey: 'user_id', as: 'addresses', onDelete: 'CASCADE' });
  Address.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

  // 11. User & Orders
  User.hasMany(Order, { foreignKey: 'user_id', as: 'orders', onDelete: 'RESTRICT' });
  Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  Order.belongsTo(Address, { foreignKey: 'address_id', as: 'shipping_address' });

  // 12. Order & Order Items
  Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items', onDelete: 'CASCADE' });
  OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
  OrderItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

  // 13. Order & Status History
  Order.hasMany(OrderStatusHistory, { foreignKey: 'order_id', as: 'status_history', onDelete: 'CASCADE' });
  OrderStatusHistory.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
  OrderStatusHistory.belongsTo(User, { foreignKey: 'changed_by', as: 'changed_by_user' });

  // 14. Order & Payments
  Order.hasMany(Payment, { foreignKey: 'order_id', as: 'payments', onDelete: 'CASCADE' });
  Payment.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

  // 15. Service Types & Bookings
  ServiceType.hasMany(ServiceBooking, { foreignKey: 'service_type_id', as: 'bookings', onDelete: 'RESTRICT' });
  ServiceBooking.belongsTo(ServiceType, { foreignKey: 'service_type_id', as: 'service_type' });

  // 16. User & Service Bookings
  User.hasMany(ServiceBooking, { foreignKey: 'user_id', as: 'service_bookings', onDelete: 'RESTRICT' });
  ServiceBooking.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  ServiceBooking.belongsTo(Address, { foreignKey: 'address_id', as: 'service_address' });

  // 17. Service Booking & Status History
  ServiceBooking.hasMany(ServiceStatusHistory, { foreignKey: 'booking_id', as: 'status_history', onDelete: 'CASCADE' });
  ServiceStatusHistory.belongsTo(ServiceBooking, { foreignKey: 'booking_id', as: 'booking' });
  ServiceStatusHistory.belongsTo(User, { foreignKey: 'changed_by', as: 'changed_by_user' });

  // 18. Service Booking & Assignment
  ServiceBooking.hasOne(ServiceAssignment, { foreignKey: 'booking_id', as: 'assignment', onDelete: 'CASCADE' });
  ServiceAssignment.belongsTo(ServiceBooking, { foreignKey: 'booking_id', as: 'booking' });

  // 19. User & Device Tokens
  User.hasMany(DeviceToken, { foreignKey: 'user_id', as: 'device_tokens', onDelete: 'CASCADE' });
  DeviceToken.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

  // 20. User & Notifications
  User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications', onDelete: 'CASCADE' });
  Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

  // 21. Product & Marketing Posts
  Product.hasMany(MarketingPost, { foreignKey: 'product_id', as: 'marketing_posts', onDelete: 'CASCADE' });
  MarketingPost.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

  associationsInitialized = true;
  console.log('[Sequelize Models] All 23 model associations successfully initialized.');
}

/**
 * Initializes associations and safely synchronizes the schema.
 * Note: Does NOT use { alter: true } or destructive { force: true }.
 */
export async function initializeSchema() {
  setupAssociations();
  console.log('[Sequelize Models] Synchronizing database schema (non-destructive)...');
  await sequelize.sync({ force: false });
  console.log('[Sequelize Models] Database schema synchronized successfully.');
}

export {
  sequelize,
  User,
  DealerProfile,
  DealerDocument,
  Category,
  Brand,
  Product,
  ProductImage,
  ProductAttribute,
  Cart,
  CartItem,
  Wishlist,
  Address,
  Order,
  OrderItem,
  OrderStatusHistory,
  Payment,
  ServiceType,
  ServiceBooking,
  ServiceStatusHistory,
  ServiceAssignment,
  DeviceToken,
  Notification,
  MarketingPost
};
