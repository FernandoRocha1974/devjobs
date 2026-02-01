const mongoose = require('mongoose');
mongoose.Promise = global.Promise;
const slug = require('slug');
const shortid = require('shortid');

const vacanteSchema = new mongoose.Schema({
    titulo: {
        type: String,
        required: 'El título es obligatorio',
        trim: true
    },
    empresa: {
        type: String,
        trim: true
    },
    ubicacion: {
        type: String,
        required: 'La ubicación es obligatoria',
        trim: true,
    },
    salario: {
        type: String,
        default: 0,
        trim: true
    },
    contrato: {
        type: String,
        trim: true
    },
    descripcion: {
        type: String,
        trim: true
    },
    url: {
        type: String,
        lowercase: true
    },
    skills: [String],
    candidatos: [{
        nombre: String,
        email: String,
        cv: String
    }],
    autor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuarios',
        required: true
    }
});
vacanteSchema.pre('save', function() {
    const url = slug(this.titulo);
    this.url = `${url}-${shortid.generate()}`;
});

//Crear un índice de texto para el buscador
vacanteSchema.index({ 
    titulo: 'text'
});


module.exports = mongoose.model('Vacante', vacanteSchema);