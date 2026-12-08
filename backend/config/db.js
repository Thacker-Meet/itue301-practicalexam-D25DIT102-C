import mongoose from 'mongoose'

export default async function connectDB() {
  const mongoUri = process.env.MONGO_URI
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables')
  }

  try {
    const conn = await mongoose.connect(mongoUri)
    console.log(
      `MongoDB connected successfully: ${conn.connection.host}/${conn.connection.name}`
    )
    return conn
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`)
    throw error
  }
}
