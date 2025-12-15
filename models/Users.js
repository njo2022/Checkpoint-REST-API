// models/User.js
// 1. Importation de Mongoose
const mongoose = require('mongoose');

// 2. Définition du Schéma de l'utilisateur
// Le Schéma définit la structure des documents (enregistrements) dans la collection.
const userSchema = new mongoose.Schema({
    // Champ 'name' : de type String, obligatoire (required: true)
    name: {
        type: String,
        required: true
    },
    // Champ 'email' : de type String, obligatoire, doit être unique dans la base
    email: {
        type: String,
        required: true,
        unique: true
    },
    // Champ 'age' : de type Number
    age: Number,
    // Vous pouvez ajouter d'autres champs selon vos besoins
});

// 3. Création et Exportation du Modèle
// Le Modèle est l'objet que nous allons utiliser dans server.js 
// pour interagir avec la collection 'users' dans MongoDB.
const User = mongoose.model('User', userSchema);

module.exports = User;