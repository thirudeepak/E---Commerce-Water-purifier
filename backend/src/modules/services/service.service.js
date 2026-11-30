import {
  sequelize,
  ServiceType,
  ServiceBooking,
  ServiceStatusHistory,
  ServiceAssignment,
  Address,
  User
} from '../../models/index.js';
import { NotificationDispatcher } from '../../jobs/notification.job.js';
import { FirestoreRealtimeService } from '../../integrations/firebase/firestore.service.js';

const INITIAL_SERVICE_TYPES = [
  {
    name: 'Installation & Setup',
    description: 'Professional wall-mounting, inlet plumbing, waste water connection, and initial TDS calibration.',
    base_price: 499.00
  },
  {
    name: 'General Maintenance & Sanitization',
    description: 'Thorough system cleaning, pipe flushing, tank disinfection, and multi-point water quality test.',
    base_price: 399.00
  },
  {
    name: 'RO Filter & Membrane Replacement',
    description: 'Replacement of pre-filter candles, carbon blocks, and high-rejection RO membrane.',
    base_price: 699.00
  },
  {
    name: 'Water Purifier Diagnostics & Repair',
    description: 'Troubleshooting low flow rate, strange taste, leaking connectors, pump vibration, or SMPS electrical faults.',
    base_price: 349.00
  },
  {
    name: 'Annual Maintenance Service (AMC)',
    description: 'Comprehensive 1-year coverage: 3 scheduled periodic service visits + 2 emergency breakdown visits.',
    base_price: 1999.00
  }
];

export class ServiceDeskService {
  /**
   * Retrieves all service types, seeding initial options if missing.
   */
  static async listServiceTypes() {
    let types = await ServiceType.findAll({
      where: { status: 'ACTIVE' },
      order: [['id', 'ASC']]
    });

    if (types.length === 0) {
      console.log('[ServiceDesk] Seeding standard service offerings...');
      for (const st of INITIAL_SERVICE_TYPES) {
        await ServiceType.findOrCreate({
          where: { name: st.name },
          defaults: { ...st, status: 'ACTIVE' }
        });
      }
      types = await ServiceType.findAll({ where: { status: 'ACTIVE' }, order: [['id', 'ASC']] });
    }

    return types;
  }

  /**
   * Customer submits a new service booking request.
   */
  static async createBooking(userId, data) {
    return await sequelize.transaction(async (t) => {
      // Validate Service Type
      const serviceType = await ServiceType.findByPk(data.service_type_id, { transaction: t });
      if (!serviceType || serviceType.status !== 'ACTIVE') {
        throw new Error('Selected service option is unavailable.');
      }

      // Validate Address
      const address = await Address.findOne({
        where: { id: data.address_id, user_id: userId },
        transaction: t
      });
      if (!address) {
        throw new Error('Valid service destination address is required.');
      }

      // Create Booking
      const booking = await ServiceBooking.create(
        {
          user_id: userId,
          service_type_id: serviceType.id,
          address_id: address.id,
          preferred_date: data.preferred_date || new Date().toISOString().slice(0, 10),
          preferred_time: data.preferred_time || '10:00 AM - 01:00 PM',
          description: data.description || 'Routine service request',
          status: 'REQUESTED'
        },
        { transaction: t }
      );

      // Record in History
      await ServiceStatusHistory.create(
        {
          booking_id: booking.id,
          old_status: null,
          new_status: 'REQUESTED',
          changed_by: userId,
          remarks: 'Service booking submitted by customer.'
        },
        { transaction: t }
      );

      // Async Realtime & Notification Dispatch
      NotificationDispatcher.dispatch({
        userId,
        title: `Service Booking Submitted (#SRV-${booking.id})`,
        message: `Your request for ${serviceType.name} is received. A technician will be assigned shortly.`,
        type: 'SERVICE',
        referenceId: booking.id
      });

      FirestoreRealtimeService.syncServiceStatus(booking.id, {
        status: 'REQUESTED',
        serviceType: serviceType.name,
        scheduledDate: booking.preferred_date,
        slot: booking.preferred_time,
        userId,
        remarks: `Requested for ${booking.preferred_date} (${booking.preferred_time})`
      });

      FirestoreRealtimeService.logAdminActivity({
        adminId: String(userId),
        action: 'SERVICE_REQUESTED',
        entityType: 'SERVICE',
        entityId: booking.id,
        details: `Service request for ${serviceType.name} booked for ${booking.preferred_date}`
      });

      return await ServiceBooking.findByPk(booking.id, {
        include: [
          { model: ServiceType, as: 'service_type' },
          { model: Address, as: 'service_address' }
        ],
        transaction: t
      });
    });
  }

  /**
   * List customer's service requests.
   */
  static async listUserBookings(userId) {
    return await ServiceBooking.findAll({
      where: { user_id: userId },
      include: [
        { model: ServiceType, as: 'service_type' },
        { model: Address, as: 'service_address' },
        { model: ServiceAssignment, as: 'assignment' }
      ],
      order: [['created_at', 'DESC']]
    });
  }

  /**
   * Admin: List all service bookings with filters.
   */
  static async listAllBookings(query = {}) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
    const offset = (page - 1) * limit;

    const where = {};
    if (query.status && query.status !== 'ALL') where.status = query.status;

    const { count, rows } = await ServiceBooking.findAndCountAll({
      where,
      limit,
      offset,
      order: [['created_at', 'DESC']],
      include: [
        { model: User, as: 'user', attributes: ['name', 'email', 'phone'] },
        { model: ServiceType, as: 'service_type' },
        { model: Address, as: 'service_address' },
        { model: ServiceAssignment, as: 'assignment' }
      ]
    });

    return {
      bookings: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  }

  /**
   * Admin: Assign a certified technician to a service booking.
   */
  static async assignTechnician(bookingId, { technician_name, technician_phone }, changedByUserId) {
    if (!technician_name || !technician_phone) {
      throw new Error('Technician name and phone number are required.');
    }

    const booking = await ServiceBooking.findByPk(bookingId, {
      include: [{ model: ServiceType, as: 'service_type' }]
    });
    if (!booking) throw new Error('Service booking not found.');

    let [assignment, created] = await ServiceAssignment.findOrCreate({
      where: { booking_id: bookingId },
      defaults: {
        booking_id: bookingId,
        technician_name,
        technician_phone,
        assigned_at: new Date()
      }
    });

    if (!created) {
      assignment.technician_name = technician_name;
      assignment.technician_phone = technician_phone;
      assignment.assigned_at = new Date();
      await assignment.save();
    }

    // Transition status to ASSIGNED
    const oldStatus = booking.status;
    booking.status = 'ASSIGNED';
    await booking.save();

    await ServiceStatusHistory.create({
      booking_id: bookingId,
      old_status: oldStatus,
      new_status: 'ASSIGNED',
      changed_by: changedByUserId,
      remarks: `Assigned technician: ${technician_name} (${technician_phone})`
    });

    // Notify user & Firestore
    NotificationDispatcher.dispatch({
      userId: booking.user_id,
      title: `Technician Assigned (#SRV-${booking.id})`,
      message: `Technician ${technician_name} (Phone: ${technician_phone}) has been assigned for your ${booking.service_type?.name}.`,
      type: 'SERVICE',
      referenceId: booking.id
    });

    FirestoreRealtimeService.syncServiceStatus(booking.id, {
      status: 'ASSIGNED',
      technicianName: technician_name,
      technicianPhone: technician_phone,
      remarks: `Technician assigned: ${technician_name}`
    });

    FirestoreRealtimeService.logAdminActivity({
      adminId: String(changedByUserId || 'ADMIN'),
      action: 'TECHNICIAN_ASSIGNED',
      entityType: 'SERVICE',
      entityId: booking.id,
      details: `Technician ${technician_name} (${technician_phone}) assigned to service #SRV-${booking.id}`
    });

    return { booking, assignment };
  }

  /**
   * Admin: Update service booking status.
   */
  static async updateStatus(bookingId, newStatus, changedByUserId, remarks = '') {
    const booking = await ServiceBooking.findByPk(bookingId);
    if (!booking) throw new Error('Service booking not found.');

    const oldStatus = booking.status;
    booking.status = newStatus;
    await booking.save();

    await ServiceStatusHistory.create({
      booking_id: bookingId,
      old_status: oldStatus,
      new_status: newStatus,
      changed_by: changedByUserId,
      remarks: remarks || `Status updated to ${newStatus}`
    });

    NotificationDispatcher.dispatch({
      userId: booking.user_id,
      title: `Service Request Update: ${newStatus}`,
      message: `Your service booking #SRV-${booking.id} is now ${newStatus}. ${remarks}`.trim(),
      type: 'SERVICE',
      referenceId: booking.id
    });

    FirestoreRealtimeService.syncServiceStatus(booking.id, {
      status: newStatus,
      remarks: remarks || `Service is ${newStatus}`
    });

    return booking;
  }
}
