import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class ServiceType extends Model {}

ServiceType.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    base_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    status: {
      type: DataTypes.ENUM('ACTIVE', 'INACTIVE'),
      allowNull: false,
      defaultValue: 'ACTIVE'
    }
  },
  {
    sequelize,
    modelName: 'ServiceType',
    tableName: 'service_types',
    updatedAt: false,
    indexes: [
      { fields: ['status'] }
    ]
  }
);
