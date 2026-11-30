import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class Cart extends Model {}

Cart.init(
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
    }
  },
  {
    sequelize,
    modelName: 'Cart',
    tableName: 'carts',
    indexes: [
      { unique: true, fields: ['user_id'] }
    ]
  }
);
