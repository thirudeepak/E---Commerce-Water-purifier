import { CartService } from './cart.service.js';

export class CartController {
  static async getCart(req, res, next) {
    try {
      const data = await CartService.getCartDetails(req.user.id, req.user);
      return res.status(200).json({
        success: true,
        message: 'Cart fetched successfully',
        data
      });
    } catch (error) {
      next(error);
    }
  }

  static async addItem(req, res, next) {
    try {
      const { product_id, quantity } = req.body;
      if (!product_id) {
        return res.status(400).json({ success: false, message: 'product_id is required' });
      }

      await CartService.addItem(req.user.id, product_id, parseInt(quantity, 10) || 1);
      const data = await CartService.getCartDetails(req.user.id, req.user);

      return res.status(200).json({
        success: true,
        message: 'Item added to cart',
        data
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateItem(req, res, next) {
    try {
      const { quantity } = req.body;
      const itemId = req.params.id;

      await CartService.updateItemQuantity(req.user.id, itemId, parseInt(quantity, 10));
      const data = await CartService.getCartDetails(req.user.id, req.user);

      return res.status(200).json({
        success: true,
        message: 'Cart updated',
        data
      });
    } catch (error) {
      next(error);
    }
  }

  static async removeItem(req, res, next) {
    try {
      await CartService.removeItem(req.user.id, req.params.id);
      const data = await CartService.getCartDetails(req.user.id, req.user);

      return res.status(200).json({
        success: true,
        message: 'Item removed from cart',
        data
      });
    } catch (error) {
      next(error);
    }
  }

  static async clearCart(req, res, next) {
    try {
      const result = await CartService.clearCart(req.user.id);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}
