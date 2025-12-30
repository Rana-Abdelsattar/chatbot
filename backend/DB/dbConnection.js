import mongoose from 'mongoose'

async function connectDB(DbURL){
    try {
        await mongoose.connect(DbURL)
        console.log(`MongoDB Connected successfully ${DbURL}`)
    } catch (error) {
        console.error(`MongoDB connection fail`, error)
        process.exit(1)
    }
}

export default connectDB