import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import connectDB from './config/mongodb.js'

// Route imports
import userRouter    from './routes/userRoute.js'
import productRouter from './routes/productRoute.js'
import cartRouter    from './routes/cartRoute.js'
import orderRouter   from './routes/orderRoute.js'

// ── App setup ─────────────────────────────────────────────
const app  = express()
const PORT = process.env.PORT || 4000

// ── Connect to MongoDB ────────────────────────────────────
connectDB()

// ── Middleware ────────────────────────────────────────────
app.use(express.json())
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:3000',
    'https://luxe-nine-mu.vercel.app',
  ],
  credentials: true,
}))

// ── Routes ────────────────────────────────────────────────
app.use('/api/user',    userRouter)
app.use('/api/product', productRouter)
app.use('/api/cart',    cartRouter)
app.use('/api/order',   orderRouter)

// ── Health check ──────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ success: true, message: 'Forever API is running 🚀' })
})

// ── 404 handler ───────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' })
})

// ── Error handler ─────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ success: false, message: 'Internal server error' })
})

// ── Start ─────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`)
})