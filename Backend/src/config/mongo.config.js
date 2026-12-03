import dns from "node:dns";
import mongoose from "mongoose";
import ENVIRONMENT from "./environment.config.js";

// En algunos entornos Windows sin DNS IPv4 configurado, Node resuelve SRV contra 127.0.0.1 (ECONNREFUSED)
if (!process.env.VERCEL) {
    const currentServers = dns.getServers();
    if (currentServers.length === 0 || currentServers.every(ip => ip === '127.0.0.1' || ip === '::1')) {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
    }
}

let connectionPromise = null;

async function connectMongoDB() {
    if (mongoose.connection.readyState === 1) {
        
        return mongoose.connection;
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(
            ENVIRONMENT.MONGO_DB_URI,
            {
                dbName: ENVIRONMENT.MONGO_DB_NAME,
                serverSelectionTimeoutMS: 10000
            }
        ).catch(error => {
            connectionPromise = null;
            throw error;
        });
    }

    await connectionPromise;

    return mongoose.connection;
}

export default connectMongoDB;
