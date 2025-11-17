// backend/config/database.js
const mongoose = require('mongoose');

/**
 * Connexion à MongoDB avec gestion avancée des erreurs,
 * des logs propres, et des événements de monitoring.
 */
const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI) {
    console.error("❌ ERREUR : MONGODB_URI n'est pas défini dans .env");
    process.exit(1);
  }

  try {
    console.log("⏳ Tentative de connexion à MongoDB...");

    const conn = await mongoose.connect(mongoURI, {
      // Sécurité & performance
      autoIndex: false,        // éviter les ralentissements en production
      maxPoolSize: 20,         // limite de connexions simultanées
      serverSelectionTimeoutMS: 5000, // timeout si Mongo ne répond pas
      socketTimeoutMS: 45000,  // timeout des opérations
    });

    console.log(`✅ MongoDB connecté : ${conn.connection.host}`);

    // Logs supplémentaires
    mongoose.connection.on("connected", () => {
      console.log("🔌 Connexion MongoDB établie.");
    });

    mongoose.connection.on("error", (err) => {
      console.error("❌ Erreur MongoDB :", err.message);
    });

    mongoose.connection.on("disconnected", () => {
      console.warn("⚠️ MongoDB déconnecté. Tentative de reconnexion...");
    });

  } catch (error) {
    console.error("❌ Échec connexion MongoDB :", error.message);

    // Attendre 5s avant nouvelle tentative
    setTimeout(connectDB, 5000);
  }
};

module.exports = connectDB;
