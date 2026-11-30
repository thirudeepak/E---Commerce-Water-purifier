import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class ServiceStatusHistory extends Model {}

ServiceStatusHistory.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    booking_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false
    },
    old_status: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    new_status: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    changed_by: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true
    },
    remarks: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'ServiceStatusHistory',
    tableName: 'service_status_history',
    updatedAt: false,
    indexes: [
      { fields: ['booking_id'] },
      { fields: ['changed_by'] }
    ]
  }
);
