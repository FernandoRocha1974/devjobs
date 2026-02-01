const passport = require('passport');
const mongoose = require('mongoose');
const Vacante = mongoose.model('Vacante');
const Usuarios = mongoose.model('Usuarios');
const crypto = require('crypto');
const enviarEmail = require('../handlers/email');


exports.autenticarUsuario = passport.authenticate('local', {
    successRedirect: '/administracion',
    failureRedirect: '/iniciar-sesion',
    failureFlash: true,
    badRequestMessage: 'Ambos campos son obligatorios'
});

//Revisar si el usuario está autenticado o no
exports.verificarUsuario = (req, res, next) => {
    //Si el usuario está autenticado, adelante
    if(req.isAuthenticated()) {
        return next();
    }
    //Si no está autenticado, redirigir al formulario
    return res.redirect('/iniciar-sesion');
}

exports.mostrarPanel = async (req, res) => {

    //consultar el usuario autenticado
    const vacantes = await Vacante.find({ autor: req.user._id }).lean();


    res.render('administracion', {
        nombrePagina: 'Panel de Administración',
        tagLine: 'Crea y administra tus vacantes desde aquí',
        cerrarSesion: true,
        nombre: req.user.nombre,
        Imagen: req.user.imagen,
        vacantes: vacantes
    });
}

//Cerrar sesión
exports.cerrarSesion = (req, res) => {
    req.logout(() => {
        req.flash('correcto', 'Has cerrado sesión correctamente');
        res.redirect('/iniciar-sesion');
    });
}

//Formulario para reestablecer contraseña
exports.formRestablecerPassword = (req, res) => {
    res.render('reestablecer-password', {
        nombrePagina: 'Reestablecer tu contraseña',
        tagLine: 'Si ya tienes una cuenta pero olvidaste tu contraseña, coloca tu email'
    });
}

//Genera un token si el usuario es válido
exports.enviarToken = async (req, res) => {
    const { email } = req.body;
    //Verificar que el usuario exista
    const usuario = await Usuarios.findOne({ email });

    if(!usuario) {
        req.flash('error', 'No existe esa cuenta');
        return res.redirect('/iniciar-sesion');
    }

    //Si el usuario existe, generar un token y enviar el email
    usuario.token = crypto.randomBytes(20).toString('hex');
    usuario.expira = Date.now() + 3600000;

    //Guardar el usuario
    await usuario.save();
    const resetUrl = `http://${req.headers.host}/reestablecer-password/${usuario.token}`;

    //Enviar el correo con el token
    await enviarEmail.enviar({
        usuario,
        subject: 'Reestablece tu contraseña en DevJobs',
        resetUrl,
        archivo: 'reset'
    });

    //Todo correcto
    req.flash('correcto', 'Se envió un mensaje a tu correo');
    res.redirect('/iniciar-sesion');
}

//Valida si el token es válido y el usuario existe, muestra el formulario
exports.restablecerPassword = async (req, res) => {
    const { token } = req.params;
    const usuario = await Usuarios.findOne({ 
        token,
        expira: { $gt: Date.now() }
    });
    if(!usuario) {
        req.flash('error', 'El formulario ya no es válido, intenta de nuevo');
        return res.redirect('/reestablecer-password');
    }
    //Todo bien, mostrar el formulario
    res.render('nuevo-password', {
        nombrePagina: 'Nuevo Password'
    });
}

//Almacena el nuevo password en la base de datos
exports.guardarPassword = async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;
    //Verificar el token y la fecha de expiración
    const usuario = await Usuarios.findOne({ 
        token,
        expira: { $gt: Date.now() }
    });
    if(!usuario) {
        req.flash('error', 'El formulario ya no es válido, intenta de nuevo');
        return res.redirect('/reestablecer-password');
    }
    //Asignar el nuevo password y limpiar valores previos
    usuario.password = password;
    usuario.token = undefined;
    usuario.expira = undefined;
    //Guardar el nuevo password
    await usuario.save();

    req.flash('correcto', 'Password modificado correctamente');
    res.redirect('/iniciar-sesion');
}