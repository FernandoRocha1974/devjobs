const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const mongoose = require('mongoose');
const Usuario = mongoose.model('Usuarios');

passport.use(new LocalStrategy(
    {
        usernameField: 'email',
        passwordField: 'password'
    },
    async (email, password, done) => {
        try {
            const usuario = await Usuario.findOne({ email: email });
            if (!usuario) {
                return done(null, false, { message: 'Usuario no encontrado' });
            }

            const verificarPassword = await usuario.compararPassword(password);
            if (!verificarPassword) {
                return done(null, false, { message: 'Password incorrecto' });
            }

            //Usuario existente y password correcto
            return done(null, usuario);
        } catch (error) {
            return done(error);
        }
    }
));


passport.serializeUser((usuario, done) => {
    done(null, usuario._id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const usuario = await Usuario.findById(id);
        done(null, usuario);
    } catch (error) {
        done(error, null);
    }
});

module.exports = passport;