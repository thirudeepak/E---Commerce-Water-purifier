import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class Wishlist extends Model {}

Wishlist.init(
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
    product_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false
    }
  },
  {
    sequelize,
    modelName: 'Wishlist',
    tableName: 'wishlists',
    updatedAt: false,
    indexes: [
      { unique: true, fields: ['user_id', 'product_id'] },
      { fields: ['user_id'] },
      { fields: ['product_id'] }
    ]
  }
);
