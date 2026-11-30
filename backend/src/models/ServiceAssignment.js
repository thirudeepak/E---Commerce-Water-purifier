import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class ServiceAssignment extends Model {}

ServiceAssignment.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    booking_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      unique: true
    },
    technician_name: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    technician_phone: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    assigned_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    modelName: 'ServiceAssignment',
    tableName: 'service_assignments',
    timestamps: false,
    indexes: [
      { unique: true, fields: ['booking_id'] }
    ]
  }
);
