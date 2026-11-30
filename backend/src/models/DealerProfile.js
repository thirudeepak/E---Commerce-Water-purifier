import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class DealerProfile extends Model {}

DealerProfile.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      unique: true
    },
    business_name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    owner_name: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    gst_number: {
      type: DataTypes.STRING(30),
      allowNull: true
    },
    business_phone: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    business_email: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    business_address: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    pincode: {
      type: DataTypes.STRING(10),
      allowNull: false
    },
    approval_status: {
      type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'),
      allowNull: false,
      defaultValue: 'PENDING'
    },
    rejection_reason: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'DealerProfile',
    tableName: 'dealer_profiles',
    indexes: [
      { unique: true, fields: ['user_id'] },
      { fields: ['approval_status'] },
      { fields: ['gst_number'] }
    ]
  }
);
