import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class Product extends Model {}

Product.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    category_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false
    },
    brand_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true
    },
    sku: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    slug: {
      type: DataTypes.STRING(280),
      allowNull: false,
      unique: true
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    retail_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    dealer_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    stock_quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    product_type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'PHYSICAL'
    },
    status: {
      type: DataTypes.ENUM('ACTIVE', 'INACTIVE', 'OUT_OF_STOCK'),
      allowNull: false,
      defaultValue: 'ACTIVE'
    },
    image_url: {
      type: DataTypes.STRING(512),
      allowNull: true
    },
    cloudinary_public_id: {
      type: DataTypes.STRING(255),
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'Product',
    tableName: 'products',
    indexes: [
      { unique: true, fields: ['sku'] },
      { unique: true, fields: ['slug'] },
      { fields: ['category_id'] },
      { fields: ['brand_id'] },
      { fields: ['status'] },
      { fields: ['retail_price'] },
      { fields: ['dealer_price'] }
    ]
  }
);
