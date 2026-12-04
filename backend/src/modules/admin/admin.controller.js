import { Op } from 'sequelize';
import {
  sequelize,
  User,
  DealerProfile,
  Product,
  Brand,
  Order,
  OrderItem,
  Address,
  Payment,
  ServiceBooking,
  MarketingPost,
  Cart
} from '../../models/index.js';
import { DealerService } from '../dealers/dealer.service.js';

export class AdminController {
  /**
   * GET /api/admin/dashboard/stats
   * Consolidated metrics for the Admin Dashboard overview + Realtime Money Flow.
   */
  static async getStats(req, res, next) {
    try {
      const [
        totalCustomers,
        totalDealers,
        pendingDealers,
        totalProducts,
        totalBrands,
        totalOrders,
        pendingOrders,
        totalServices,
        marketingPostsCount,
        allOrders
      ] = await Promise.all([
        User.count({ where: { role: 'CUSTOMER' } }),
        User.count({ where: { role: 'DEALER' } }),
        DealerProfile.count({ where: { approval_status: 'PENDING' } }),
        Product.count({ where: { status: 'ACTIVE' } }),
        Brand.count(),
        Order.count(),
        Order.count({ where: { order_status: 'PENDING' } }),
        ServiceBooking.count(),
        MarketingPost.count(),
        Order.findAll({
          order: [['id', 'ASC']]
        })
      ]);

      // Financial revenue calculation
      let allTimeRevenue = 0;
      let customerRevenue = 0;
      let dealerRevenue = 0;

      // Realtime daily money flow data points (last 7 days window)
      const dateMap = {};
      const now = new Date();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const dateKey = d.toISOString().slice(0, 10);
        const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        dateMap[dateKey] = { date: dateKey, label, customer: 0, dealer: 0, total: 0 };
      }

      for (const order of allOrders) {
        const amount = parseFloat(order.total_amount) || 0;
        allTimeRevenue += amount;
        if (order.order_type === 'DEALER') {
          dealerRevenue += amount;
        } else {
          customerRevenue += amount;
        }

        const rawDate = order.createdAt || order.created_at;
        const dateObj = rawDate ? new Date(rawDate) : null;
        const orderDateKey = dateObj && !isNaN(dateObj.getTime())
          ? dateObj.toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10);

        if (dateMap[orderDateKey]) {
          if (order.order_type === 'DEALER') {
            dateMap[orderDateKey].dealer += amount;
          } else {
            dateMap[orderDateKey].customer += amount;
          }
          dateMap[orderDateKey].total += amount;
        }
      }

      const moneyFlow = Object.values(dateMap);

      return res.status(200).json({
        success: true,
        message: 'Dashboard statistics fetched successfully',
        data: {
          totalCustomers,
          totalDealers,
          pendingDealers,
          totalProducts,
          totalBrands,
          totalOrders,
          pendingOrders,
          totalServices,
          marketingPostsCount,
          allTimeRevenue: parseFloat(allTimeRevenue.toFixed(2)),
          customerRevenue: parseFloat(customerRevenue.toFixed(2)),
          dealerRevenue: parseFloat(dealerRevenue.toFixed(2)),
          moneyFlow
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/admin/dealers
   */
  static async listDealers(req, res, next) {
    try {
      const result = await DealerService.listDealers(req.query);
      return res.status(200).json({
        success: true,
        message: 'Dealers fetched successfully',
        data: result.dealers,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/admin/dealers/:id
   */
  static async getDealer(req, res, next) {
    try {
      const dealer = await DealerService.getDealerById(req.params.id);
      if (!dealer) {
        return res.status(404).json({ success: false, message: 'Dealer not found' });
      }
      return res.status(200).json({
        success: true,
        message: 'Dealer fetched successfully',
        data: dealer
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/admin/dealers/:id/approve
   */
  static async approveDealer(req, res, next) {
    try {
      const dealer = await DealerService.approveDealer(req.params.id);
      return res.status(200).json({
        success: true,
        message: `Dealer "${dealer.business_name}" approved successfully. Wholesale access unlocked.`,
        data: dealer
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/admin/dealers/:id/reject
   */
  static async rejectDealer(req, res, next) {
    try {
      const reason = req.body.reason || 'Application credentials could not be verified.';
      const dealer = await DealerService.rejectDealer(req.params.id, reason);
      return res.status(200).json({
        success: true,
        message: `Dealer "${dealer.business_name}" rejected.`,
        data: dealer
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/admin/customers
   */
  static async listCustomers(req, res, next) {
    try {
      const page = Math.max(1, parseInt(req.query.page, 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
      const offset = (page - 1) * limit;
      const { search, status } = req.query;

      const where = { role: 'CUSTOMER' };
      if (status && status !== 'ALL') {
        where.status = status;
      }
      if (search && search.trim()) {
        const queryTerm = search.trim();
        where[Op.or] = [
          { name: { [Op.like]: `%${queryTerm}%` } },
          { email: { [Op.like]: `%${queryTerm}%` } },
          { phone: { [Op.like]: `%${queryTerm}%` } }
        ];
      }

      const { count, rows } = await User.findAndCountAll({
        where,
        limit,
        offset,
        order: [['created_at', 'DESC']],
        attributes: [
          'id',
          'firebase_uid',
          'name',
          'email',
          'phone',
          'status',
          'created_at',
          [
            sequelize.literal(`(
              SELECT COUNT(*) FROM orders AS o WHERE o.user_id = User.id
            )`),
            'order_count'
          ],
          [
            sequelize.literal(`(
              SELECT COUNT(*) FROM service_bookings AS sb WHERE sb.user_id = User.id
            )`),
            'service_count'
          ],
          [
            sequelize.literal(`(
              SELECT COUNT(*) FROM service_bookings AS sb 
              WHERE sb.user_id = User.id AND sb.status IN ('REQUESTED', 'APPROVED', 'ASSIGNED', 'IN_PROGRESS')
            )`),
            'active_service_count'
          ]
        ]
      });

      return res.status(200).json({
        success: true,
        message: 'Customers fetched successfully',
        data: rows,
        pagination: { page, limit, total: count, totalPages: Math.ceil(count / limit) }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/admin/customers
   */
  static async createCustomer(req, res, next) {
    try {
      const { name, email, phone, status = 'ACTIVE' } = req.body;
      if (!name || !email) {
        return res.status(400).json({ success: false, message: 'Customer name and email are required.' });
      }

      const existing = await User.findOne({ where: { email } });
      if (existing) {
        return res.status(409).json({ success: false, message: 'A user with this email already exists.' });
      }

      const mockUid = `usr_cust_${Date.now()}_${Math.random().toString(36).substring(4, 8)}`;
      const customer = await User.create({
        firebase_uid: mockUid,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone ? phone.trim() : null,
        role: 'CUSTOMER',
        status
      });

      // Ensure user cart is initialized
      await Cart.findOrCreate({ where: { user_id: customer.id } });

      return res.status(201).json({
        success: true,
        message: `Customer "${customer.name}" created successfully.`,
        data: customer
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/admin/customers/:id/status
   */
  static async updateCustomerStatus(req, res, next) {
    try {
      const { status } = req.body;
      if (!['ACTIVE', 'INACTIVE', 'SUSPENDED'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid customer status value.' });
      }

      const customer = await User.findOne({
        where: { id: req.params.id, role: 'CUSTOMER' }
      });

      if (!customer) {
        return res.status(404).json({ success: false, message: 'Customer not found.' });
      }

      customer.status = status;
      await customer.save();

      return res.status(200).json({
        success: true,
        message: `Customer status updated to ${status}.`,
        data: customer
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/admin/customers/:id/hold-services
   */
  static async holdCustomerServices(req, res, next) {
    try {
      const customer = await User.findOne({
        where: { id: req.params.id, role: 'CUSTOMER' }
      });

      if (!customer) {
        return res.status(404).json({ success: false, message: 'Customer not found.' });
      }

      // Update active service requests to CANCELLED with hold notice
      const [updatedCount] = await ServiceBooking.update(
        {
          status: 'CANCELLED',
          description: sequelize.literal(
            `CONCAT(COALESCE(description, ''), ' [HELD BY ADMIN on ${new Date().toISOString().slice(0, 10)}]')`
          )
        },
        {
          where: {
            user_id: customer.id,
            status: ['REQUESTED', 'APPROVED', 'ASSIGNED', 'IN_PROGRESS']
          }
        }
      );

      return res.status(200).json({
        success: true,
        message: `${updatedCount} active service booking(s) placed on hold for "${customer.name}".`,
        data: { heldCount: updatedCount }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/admin/customers/:id
   */
  static async deleteCustomer(req, res, next) {
    try {
      const customer = await User.findOne({
        where: { id: req.params.id, role: 'CUSTOMER' }
      });

      if (!customer) {
        return res.status(404).json({ success: false, message: 'Customer not found.' });
      }

      // If user has orders or services, soft-delete by deactivating
      const orderCount = await Order.count({ where: { user_id: customer.id } });
      if (orderCount > 0) {
        customer.status = 'INACTIVE';
        await customer.save();
        return res.status(200).json({
          success: true,
          message: `Customer "${customer.name}" has ${orderCount} historical order(s). Marked as INACTIVE to preserve audit integrity.`,
          data: customer
        });
      }

      await Cart.destroy({ where: { user_id: customer.id } });
      await customer.destroy();

      return res.status(200).json({
        success: true,
        message: `Customer "${customer.name}" removed permanently.`
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/admin/customers/:id
   */
  static async getCustomer(req, res, next) {
    try {
      const customer = await User.findOne({
        where: { id: req.params.id, role: 'CUSTOMER' },
        include: [
          {
            model: Address,
            as: 'addresses'
          },
          {
            model: Order,
            as: 'orders',
            include: [{ model: OrderItem, as: 'items' }],
            order: [['created_at', 'DESC']],
            limit: 10
          },
          {
            model: ServiceBooking,
            as: 'service_bookings',
            order: [['created_at', 'DESC']],
            limit: 10
          }
        ]
      });

      if (!customer) {
        return res.status(404).json({ success: false, message: 'Customer not found.' });
      }

      return res.status(200).json({
        success: true,
        message: 'Customer fetched successfully',
        data: customer
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/admin/customers/:id
   */
  static async updateCustomer(req, res, next) {
    try {
      const { name, email, phone, status } = req.body;
      const customer = await User.findOne({
        where: { id: req.params.id, role: 'CUSTOMER' }
      });

      if (!customer) {
        return res.status(404).json({ success: false, message: 'Customer not found.' });
      }

      if (name) customer.name = name.trim();
      if (email) customer.email = email.trim().toLowerCase();
      if (phone !== undefined) customer.phone = phone ? phone.trim() : null;
      if (status && ['ACTIVE', 'INACTIVE', 'SUSPENDED'].includes(status)) {
        customer.status = status;
      }

      await customer.save();

      return res.status(200).json({
        success: true,
        message: `Customer "${customer.name}" updated successfully.`,
        data: customer
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/admin/seed/catalog
   * Seeds full product catalog (50+ products, categories, brands) on live database.
   */
  static async seedCatalog(req, res, next) {
    try {
      const { seedCatalogData } = await import('../../scripts/seedCatalog.js');
      const stats = await seedCatalogData();
      return res.status(200).json({
        success: true,
        message: 'Product catalog seeded successfully on live database.',
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/admin/seed/admin
   * Seeds or verifies the master admin account on live database.
   */
  static async seedAdmin(req, res, next) {
    try {
      const { ensureAdminSeed } = await import('../../scripts/seedAdmin.js');
      const adminUser = await ensureAdminSeed();
      return res.status(200).json({
        success: true,
        message: 'Admin account seeded/verified successfully on live database.',
        data: {
          id: adminUser.id,
          email: adminUser.email,
          role: adminUser.role,
          status: adminUser.status
        }
      });
    } catch (error) {
      next(error);
    }
  }
}
