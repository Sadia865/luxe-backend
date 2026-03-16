import express from 'express'
import { listProducts, getProduct } from '../controllers/productController.js'

const productRouter = express.Router()

productRouter.get('/list',         listProducts)
productRouter.get('/:productId',   getProduct)

export default productRouter