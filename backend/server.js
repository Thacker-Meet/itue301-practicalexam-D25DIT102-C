import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import connectDB from './config/db.js'
import './listeners/notificationListener.js'
import errorHandler from './middleware/errorHandler.js'
import notFound from './middleware/notFound.js'
import requestLogger from './middleware/requestLogger.js'
import authRoutes from './routes/authRoutes.js'
import hubRoutes from './routes/hubRoutes.js'
import parcelRoutes from './routes/parcelRoutes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(requestLogger)

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://localhost:4173'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

app.use(express.json())

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'SwiftParcel API is running',
  })
})

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/hubs', hubRoutes)
app.use('/api/v1/parcels', parcelRoutes)

app.use(notFound)
app.use(errorHandler)

async function startServer() {
  try {
    await connectDB()
    app.listen(PORT, () => {
      console.log(`SwiftParcel backend server running on port ${PORT}`)
    })
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`)
    process.exit(1)
  }
}

startServer()
