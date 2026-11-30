import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class ProductImage extends Model {}

ProductImage.init(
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
    image_url: {
      type: DataTypes.STRING(512),
      allowNull: false
    },
    cloudinary_public_id: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    sort_order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    }
  },
  {
    sequelize,
    modelName: 'ProductImage',
    tableName: 'product_images',
    updatedAt: false,
    indexes: [
      { fields: ['product_id'] },
      { fields: ['sort_order'] }
    ]
  }
);
