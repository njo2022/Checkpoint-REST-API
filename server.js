// 1. Importation des dépendances et configuration de dotenv
const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config({ path: './config/.env' }); // Charge les variables d'environnement depuis le fichier .env

const app = express();

// 2. Middleware pour analyser les corps de requêtes (JSON)
app.use(express.json());

// 3. Fonction pour se connecter à la base de données
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('🎉 Connexion à la base de données établie avec succès !');
    } catch (error) {
        console.error('❌ Échec de la connexion à la base de données :', error.message);
        // Quitter le processus en cas d'échec critique
        process.exit(1); 
    }
};

connectDB(); // Appel de la fonction de connexion

// 4. Lancement du serveur Express
const PORT = process.env.PORT || 5000;

// 5. Importation du Modèle Utilisateur
const User = require('./models/Users'); // Le chemin vers votre fichier User.js

app.listen(PORT, (err) => {
    if (err) throw err;
    console.log(`🚀 Serveur démarré sur le port ${PORT}`);
});

// Route GET : RETURN ALL USERS
app.get('/users', async (req, res) => {
    try {
        // Mongoose : .find() sans argument retourne tous les documents de la collection 'User'.
        const users = await User.find(); 
        
        // Succès : retourne le statut 200 (OK) avec le tableau d'utilisateurs en JSON.
        res.status(200).json(users);
    } catch (error) {
        // Erreur : retourne le statut 500 (Internal Server Error) avec le message d'erreur.
        console.error('Erreur lors de la récupération des utilisateurs :', error);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// Route POST : ADD A NEW USER TO THE DATABASE
app.post('/users', async (req, res) => {
    try {
        // Récupération des données du corps de la requête
        const newUser = new User({
            name: req.body.name,
            email: req.body.email,
            age: req.body.age
        });

        // Mongoose : .save() enregistre le nouvel objet dans la base de données.
        const user = await newUser.save();
        
        // Succès : retourne le statut 201 (Created) avec l'utilisateur qui vient d'être créé.
        res.status(201).json({ message: 'Utilisateur créé avec succès.', user });
    } catch (error) {
        // Gérer spécifiquement l'erreur de validation ou de duplicata (email unique)
        console.error('Erreur lors de l\'ajout d\'un utilisateur :', error);
        res.status(400).json({ message: 'Échec de la création de l\'utilisateur.', error: error.message });
    }
});

// Route PUT : EDIT A USER BY ID
app.put('/users/:id', async (req, res) => {
    try {
        const userId = req.params.id; // L'ID est extrait de l'URL
        const updateData = req.body;  // Les nouvelles données sont dans le corps de la requête

        // Mongoose : .findByIdAndUpdate(id, nouvelles_donnees, options)
        // L'option { new: true } retourne le document mis à jour au lieu de l'ancien.
        const updatedUser = await User.findByIdAndUpdate(
            userId, 
            updateData, 
            { new: true, runValidators: true }
        );

        if (!updatedUser) {
            // L'utilisateur n'existe pas
            return res.status(404).json({ message: 'Utilisateur non trouvé.' });
        }
        
        // Succès : retourne le statut 200 (OK) avec l'utilisateur mis à jour.
        res.status(200).json({ message: 'Utilisateur mis à jour avec succès.', user: updatedUser });
    } catch (error) {
        console.error('Erreur lors de la mise à jour de l\'utilisateur :', error);
        res.status(400).json({ message: 'Échec de la mise à jour de l\'utilisateur.', error: error.message });
    }
});

// Route DELETE : REMOVE A USER BY ID
app.delete('/users/:id', async (req, res) => {
    try {
        const userId = req.params.id;

        // Mongoose : .findByIdAndDelete(id) supprime le document correspondant.
        const deletedUser = await User.findByIdAndDelete(userId);

        if (!deletedUser) {
            // L'utilisateur n'existe pas
            return res.status(404).json({ message: 'Utilisateur non trouvé.' });
        }

        // Succès : retourne le statut 200 (OK) avec un message de confirmation.
        // On pourrait aussi retourner l'objet supprimé (deletedUser).
        res.status(200).json({ message: 'Utilisateur supprimé avec succès.', user: deletedUser });
    } catch (error) {
        console.error('Erreur lors de la suppression de l\'utilisateur :', error);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});