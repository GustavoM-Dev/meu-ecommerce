import { Router } from "express";
import { Category, Product } from '../models/index.js';
import { homeController } from "../controllers/homeController.js";
import { CatalogService } from '../services/CatalogService.js';
import { CatalogController } from '../controllers/CatalogController.js';

const catalogService = new CatalogService({ Product, Category });
const catalogController = new CatalogController(catalogService);

export const router = Router();

router.get('/', homeController.index);

router.get('/produtos', catalogController.listProducts);
router.get('/produtos/:slug', catalogController.showProduct);
router.get('/categorias/:slug', catalogController.showCategory);