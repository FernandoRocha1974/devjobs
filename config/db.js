
const mongoose = require('mongoose');
require('dotenv').config({ path: 'variables.env' });

// Debug: mostrar el valor de la variable de entorno
console.log('DATABASE_URL:', process.env.DATABASE_URL);

// mongoose.connect(process.env.DATABASE_URL, {
//     useNewUrlParser: true,
//     useUnifiedTopology: true, // Recomendado
// });
mongoose.connect(process.env.DATABASE_URL);

mongoose.connection.on('error', (error) => {
    console.log('Error de conexión a la base de datos:', error);
})

mongoose.connection.once('open', () => {
    console.log('Conectado a MongoDB');
});

//Importar los modelos
require('../models/Vacantes');
require('../models/Usuarios');