const mongoose = require('mongoose');
const Vacante = mongoose.model('Vacante');

exports.mostrarTrabajos = async (req, res, next) => {

    const vacantes = await Vacante.find().lean();

    if(!vacantes){
        return next();
    }

    res.render('home', {
        nombrePagina: 'devJobs',
        tagLine: 'Encuentra y publica trabajos para Desarrolladores Web',
        barra: true,
        boton: true,
        vacantes : vacantes,
        // cerrarSesion: true,
        // nombre: req.user.nombre,
    });
}