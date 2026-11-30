import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class Payment extends Model {}

Payment.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    order_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false
    },
    provider: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'RAZORPAY'
    },
    razorpay_order_id: {
      type: DataTypes.STRING(128),
      allowNull: true
    },
    razorpay_payment_id: {
      type: DataTypes.STRING(128),
      allowNull: true
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    currency: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'INR'
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'),
      allowNull: false,
      defaultValue: 'PENDING'
    },
    signature_verified_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'Payment',
    tableName: 'payments',
    indexes: [
      { fields: ['order_id'] },
      { fields: ['razorpay_order_id'] },
      { fields: ['razorpay_payment_id'] },
      { fields: ['status'] }
    ]
  }
);
