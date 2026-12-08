import dotenv from 'dotenv'
import mongoose from 'mongoose'
import connectDB from '../config/db.js'
import Hub from '../models/Hub.js'

dotenv.config()

const SAMPLE_HUBS = [
  {
    name: 'Vadodara Central Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Ahmedabad Main Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Distribution Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: false,
  },
]

async function seedDatabase() {
  try {
    await connectDB()

    let insertedCount = 0
    for (const hubData of SAMPLE_HUBS) {
      const existing = await Hub.findOne({ name: hubData.name })
      if (!existing) {
        await Hub.create(hubData)
        insertedCount += 1
        console.log(`Inserted hub: ${hubData.name}`)
      } else {
        console.log(`Hub already exists (skipped): ${hubData.name}`)
      }
    }

    console.log(
      `Seed complete. Inserted ${insertedCount} hub(s); existing database records preserved.`
    )
  } catch (error) {
    console.error(`Seed failed: ${error.message}`)
    process.exitCode = 1
  } finally {
    await mongoose.connection.close()
  }
}

seedDatabase()
