import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class ServiceBooking extends Model {}

ServiceBooking.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false
    },
    service_type_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false
    },
    address_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false
    },
    preferred_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    preferred_time: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('REQUESTED', 'APPROVED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'),
      allowNull: false,
      defaultValue: 'REQUESTED'
    }
  },
  {
    sequelize,
    modelName: 'ServiceBooking',
    tableName: 'service_bookings',
    indexes: [
      { fields: ['user_id'] },
      { fields: ['service_type_id'] },
      { fields: ['status'] },
      { fields: ['preferred_date'] }
    ]
  }
);
