import express from 'express'
import {
  placeOrder,
  placeOrderStripe,
  verifyStripe,
  userOrders,
} from '../controllers/orderController.js'
import authUser from '../middleware/auth.js'

const orderRouter = express.Router()

orderRouter.post('/place',       authUser, placeOrder)
orderRouter.post('/stripe',      authUser, placeOrderStripe)
orderRouter.post('/verifystripe',authUser, verifyStripe)
orderRouter.post('/userorders',  authUser, userOrders)

export default orderRouter