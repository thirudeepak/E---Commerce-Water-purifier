import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class Brand extends Model {}

Brand.init(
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
    logo_url: {
      type: DataTypes.STRING(512),
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('ACTIVE', 'INACTIVE'),
      allowNull: false,
      defaultValue: 'ACTIVE'
    }
  },
  {
    sequelize,
    modelName: 'Brand',
    tableName: 'brands',
    indexes: [
      { fields: ['status'] }
    ]
  }
);
