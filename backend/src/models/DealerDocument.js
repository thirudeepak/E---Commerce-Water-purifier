import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class DealerDocument extends Model {}

DealerDocument.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    dealer_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false
    },
    document_type: {
      type: DataTypes.STRING(100),
      allowNull: false // e.g. 'GST_CERTIFICATE', 'TRADE_LICENSE', 'PAN_CARD'
    },
    file_url: {
      type: DataTypes.STRING(512),
      allowNull: false
    },
    cloudinary_public_id: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    verification_status: {
      type: DataTypes.ENUM('PENDING', 'VERIFIED', 'REJECTED'),
      allowNull: false,
      defaultValue: 'PENDING'
    }
  },
  {
    sequelize,
    modelName: 'DealerDocument',
    tableName: 'dealer_documents',
    updatedAt: false, // created_at only per specification
    indexes: [
      { fields: ['dealer_id'] },
      { fields: ['verification_status'] }
    ]
  }
);
