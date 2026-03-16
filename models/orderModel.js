import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    items: {
      type: Array,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    address: {
      type: Object,
      required: true,
    },
    status: {
      type: String,
      default: 'Order Placed',
      enum: [
        'Order Placed',
        'Packing',
        'Shipped',
        'Out for delivery',
        'Delivered',
        'Cancelled',
      ],
    },
    paymentMethod: {
      type: String,
      required: true,
      enum: ['COD', 'Stripe'],
    },
    payment: {
      type: Boolean,
      default: false,
    },
    date: {
      type: Number,
      default: Date.now,
    },
  },
  { timestamps: true }
)

const orderModel =
  mongoose.models.order || mongoose.model('order', orderSchema)

export default orderModel