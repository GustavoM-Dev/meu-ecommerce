import { DataTypes, Model } from "sequelize";
import { sequelize } from '../config/database.js';

export class Product extends Model { }

Product.init(
    {
        id: {
            type: DataTypes.INTEGER.UNSIGNED,
            autoIncrement: true,
            primaryKey: true,
        },
        categoryId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
        },
        type: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true,
        },
        sku: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true,
        },
        name: {
            type: DataTypes.STRING(150),
            allowNull: false,
        },
        slug: {
            type: DataTypes.STRING(180),
            allowNull: false,
            unique: true,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        manufacturer: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        manufacturerPartNumber: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        price: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        unit: {
            type: DataTypes.ENUM('un', 'm', 'kit', 'h'),
            allowNull: false,
            defaultValue: 'un',
        },
        trackStock: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
        stockQuantity: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: '0.00'
        },
        minOrderQuantity: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: '1.00',
        },
        quantityStep: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: '1.00',
        },
        weightGrams: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: true,
        },
        specifications: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
    },
    {
        sequelize,
        modelName: 'Product',
        tableName: 'products',
        timestamps: true,
    },
);