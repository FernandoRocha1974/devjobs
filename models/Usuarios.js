const mongoose = require('mongoose');
mongoose.Promise = global.Promise;
const bcrypt = require('bcrypt');

const usuariosSchema = new mongoose.Schema({
    email: {
        type: String,
        unique: true,
        lowercase: true,
        trim: true
    },
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        trim: true
    },
    token: String,
    expira: Date,
    imagen: String
});


// Método para hashear los passwords
usuariosSchema.pre('save', async function() {
    // Solo hashear el password si se ha modificado o es nuevo
    if(!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 10);
});

// Envía alerta cuando un usuario ya está registrado
usuariosSchema.post('save', function(error, doc, next) {
    if(error.name === 'MongoServerError' && error.code === 11000) {
        next('El correo ya está registrado');
    } else {
        next(error);
    }
});

// Autenticar usuarios
usuariosSchema.methods = {
    compararPassword: function(passwordFormulario) {
        return bcrypt.compare(passwordFormulario, this.password);
    }
}

// usuariosSchema.statics.autenticar = async function(email, password) {
//     const usuario = await this.findOne({ email });
//     if(!usuario) {
//         throw new Error('El usuario no existe');
//     }
//     const passwordCorrecto = await bcrypt.compare(password, usuario.password);
//     if(!passwordCorrecto) {
//         throw new Error('Password incorrecto');
//     }
//     return usuario;
// }


module.exports = mongoose.model('Usuarios', usuariosSchema);