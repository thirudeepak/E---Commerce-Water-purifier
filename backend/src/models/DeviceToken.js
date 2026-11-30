import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class DeviceToken extends Model {}

DeviceToken.init(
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
    fcm_token: {
      type: DataTypes.STRING(512),
      allowNull: false
    },
    platform: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'ANDROID'
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    }
  },
  {
    sequelize,
    modelName: 'DeviceToken',
    tableName: 'device_tokens',
    indexes: [
      { fields: ['user_id'] },
      { fields: ['fcm_token'] }
    ]
  }
);
