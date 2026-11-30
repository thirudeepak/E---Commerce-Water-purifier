import { Cart, CartItem, Product, Category, Brand } from '../../models/index.js';

export class CartService {
  /**
   * Get or create active cart for a user.
   */
  static async getOrCreateCart(userId) {
    let [cart] = await Cart.findOrCreate({
      where: { user_id: userId }
    });
    return cart;
  }

  /**
   * Fetch complete cart with items, products, and role-calculated pricing.
   */
  static async getCartDetails(userId, user) {
    const cart = await this.getOrCreateCart(userId);

    const items = await CartItem.findAll({
      where: { cart_id: cart.id },
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'sku', 'name', 'retail_price', 'dealer_price', 'stock_quantity', 'image_url', 'status'],
          include: [
            { model: Category, as: 'category', attributes: ['name'] },
            { model: Brand, as: 'brand', attributes: ['name'] }
          ]
        }
      ],
      order: [['created_at', 'ASC']]
    });

    const isApprovedDealer = user && user.role === 'DEALER' && user.dealer_profile?.approval_status === 'APPROVED';

    let subtotal = 0;
    const formattedItems = items.map((item) => {
      const p = item.product;
      const unitPrice = isApprovedDealer && p.dealer_price
        ? parseFloat(p.dealer_price)
        : parseFloat(p.retail_price);

      const lineTotal = unitPrice * item.quantity;
      subtotal += lineTotal;

      return {
        id: item.id,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: unitPrice,
        subtotal: lineTotal,
        product: {
          id: p.id,
          sku: p.sku,
          name: p.name,
          image_url: p.image_url,
          retail_price: parseFloat(p.retail_price),
          dealer_price: isApprovedDealer && p.dealer_price ? parseFloat(p.dealer_price) : undefined,
          stock_quantity: p.stock_quantity,
          status: p.status,
          category: p.category?.name,
          brand: p.brand?.name
        }
      };
    });

    const deliveryCharge = subtotal > 1000 || subtotal === 0 ? 0 : 99;
    const totalAmount = subtotal + deliveryCharge;

    return {
      cart_id: cart.id,
      pricing_tier: isApprovedDealer ? 'DEALER_WHOLESALE' : 'CUSTOMER_RETAIL',
      items: formattedItems,
      item_count: items.reduce((acc, i) => acc + i.quantity, 0),
      subtotal: parseFloat(subtotal.toFixed(2)),
      delivery_charge: deliveryCharge,
      total_amount: parseFloat(totalAmount.toFixed(2))
    };
  }

  /**
   * Add item to cart or increment quantity.
   */
  static async addItem(userId, productId, quantity = 1) {
    const product = await Product.findByPk(productId);
    if (!product || product.status === 'INACTIVE') {
      throw new Error('Product is unavailable.');
    }

    if (product.stock_quantity < quantity) {
      throw new Error(`Insufficient stock. Only ${product.stock_quantity} units available.`);
    }

    const cart = await this.getOrCreateCart(userId);

    let [item, created] = await CartItem.findOrCreate({
      where: {
        cart_id: cart.id,
        product_id: productId
      },
      defaults: {
        cart_id: cart.id,
        product_id: productId,
        quantity
      }
    });

    if (!created) {
      const newQty = item.quantity + quantity;
      if (product.stock_quantity < newQty) {
        throw new Error(`Cannot add more. Exceeds total stock of ${product.stock_quantity}.`);
      }
      item.quantity = newQty;
      await item.save();
    }

    return item;
  }

  /**
   * Update item quantity.
   */
  static async updateItemQuantity(userId, itemId, quantity) {
    const cart = await this.getOrCreateCart(userId);
    const item = await CartItem.findOne({
      where: { id: itemId, cart_id: cart.id },
      include: [{ model: Product, as: 'product' }]
    });

    if (!item) throw new Error('Cart item not found.');

    if (quantity <= 0) {
      await item.destroy();
      return { removed: true };
    }

    if (item.product.stock_quantity < quantity) {
      throw new Error(`Cannot set quantity to ${quantity}. Only ${item.product.stock_quantity} units in stock.`);
    }

    item.quantity = quantity;
    await item.save();
    return item;
  }

  /**
   * Remove item from cart.
   */
  static async removeItem(userId, itemId) {
    const cart = await this.getOrCreateCart(userId);
    const item = await CartItem.findOne({
      where: { id: itemId, cart_id: cart.id }
    });

    if (!item) throw new Error('Cart item not found.');
    await item.destroy();
    return { success: true };
  }

  /**
   * Clear entire cart.
   */
  static async clearCart(userId) {
    const cart = await this.getOrCreateCart(userId);
    await CartItem.destroy({ where: { cart_id: cart.id } });
    return { success: true, message: 'Cart cleared.' };
  }
}
