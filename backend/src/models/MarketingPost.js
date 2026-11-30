import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class MarketingPost extends Model {}

MarketingPost.init(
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
    caption: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    hashtags: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    image_url: {
      type: DataTypes.STRING(512),
      allowNull: false
    },
    cloudinary_public_id: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    scheduled_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    published_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'PROCESSING', 'PUBLISHED', 'FAILED'),
      allowNull: false,
      defaultValue: 'PENDING'
    },
    platform_post_id: {
      type: DataTypes.STRING(128),
      allowNull: true
    },
    error_message: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'MarketingPost',
    tableName: 'marketing_posts',
    indexes: [
      { fields: ['product_id'] },
      { fields: ['status'] },
      { fields: ['scheduled_at'] },
      { fields: ['published_at'] }
    ]
  }
);
