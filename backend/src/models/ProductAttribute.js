import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class ProductAttribute extends Model {}

ProductAttribute.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    product_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false
    },
    attribute_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    attribute_value: {
      type: DataTypes.TEXT,
      allowNull: false
    }
  },
  {
    sequelize,
    modelName: 'ProductAttribute',
    tableName: 'product_attributes',
    timestamps: false,
    indexes: [
      { fields: ['product_id'] },
      { fields: ['attribute_name'] }
    ]
  }
);
