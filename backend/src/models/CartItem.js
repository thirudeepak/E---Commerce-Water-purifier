import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class CartItem extends Model {}

CartItem.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    cart_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false
    },
    product_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1
      }
    }
  },
  {
    sequelize,
    modelName: 'CartItem',
    tableName: 'cart_items',
    indexes: [
      { unique: true, fields: ['cart_id', 'product_id'] },
      { fields: ['cart_id'] },
      { fields: ['product_id'] }
    ]
  }
);
