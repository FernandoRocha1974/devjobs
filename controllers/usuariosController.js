const mongoose = require('mongoose');
const Usuario = mongoose.model('Usuarios');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const shortid = require('shortid');


exports.formCrearCuenta = (req, res) => {
    res.render('crear-cuenta', {
        nombrePagina: 'Crear Cuenta en DevJobs',
        tagline: 'Comienza a publicar tus vacantes gratis, solo debes crear una cuenta'
    });
}

exports.validarRegistro = [
    body('nombre')
        .notEmpty().withMessage('El Nombre es Obligatorio')
        .trim()
        .escape(),
    body('email')
        .isEmail().withMessage('Agrega un email válido')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('El password es obligatorio')
        .trim()
        .escape(),
    body('confirmar_password')
            .notEmpty().withMessage('Confirmar password es obligatorio')
            .trim()
            .escape()
            .custom((value, { req }) => value === req.body.password)
            .withMessage('Los passwords no coinciden'),
    (req, res, next) => {
        const errores = validationResult(req);

        console.log(errores);

        if (!errores.isEmpty()) {
            req.flash('error', errores.array().map(error => error.msg));
            
            return res.render('crear-cuenta', {
                nombrePagina: 'Crear Cuenta en DevJobs',
                tagline: 'Comienza a publicar tus vacantes gratis, solo debes crear una cuenta',
                mensajes: req.flash()
            });
        }

        next();
    }
];

exports.crearUsuario = async (req, res, next) => {
    // crear el usuario
    const usuario = new Usuario(req.body);
    //console.log(usuario);

    try {
        await usuario.save();
        res.redirect('/iniciar-sesion');
    }
    catch (error) {
        req.flash('error', error);
        return res.redirect('/crear-cuenta');
    }

}

exports.formIniciarSesion = (req, res) => {
    res.render('iniciar-sesion', {
        nombrePagina: 'Iniciar Sesión DevJobs'
    });
}

//Form editar Perfil
exports.formEditarPerfil = (req, res) => {
    res.render('editar-perfil', {
        nombrePagina: 'Editar Perfil en DevJobs',
        usuario: req.user.toObject(),
        cerrarSesion: true,
        nombre: req.user.nombre,
        Imagen: req.user.imagen
    });
}

//Guardar cambios en el perfil
exports.editarPerfil = async (req, res) => {
    const usuario = await Usuario.findById(req.user._id);
    usuario.nombre = req.body.nombre;
    usuario.email = req.body.email;
    if (req.body.password) {
        usuario.password = req.body.password;
    }

    // console.log(req.file);
    if (req.file) {
        usuario.imagen = req.file.filename;
    } else {
        console.log('No hay imagen');
    }

    await usuario.save();

    req.flash('correcto', 'Cambios Guardados Correctamente');
    res.redirect('/administracion');
}

//Sanitizar y validar el perfil
exports.validarPerfil = [
    body('nombre')
        .notEmpty().withMessage('El Nombre es Obligatorio')
        .trim()
        .escape(),
    body('email')
        .isEmail().withMessage('Agrega un email válido')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('El password es obligatorio')
        .trim()
        .escape(),
    (req, res, next) => {
        const errores = validationResult(req);

        console.log(errores);

        if (!errores.isEmpty()) {
            req.flash('error', errores.array().map(error => error.msg));
            
            return res.render('editar-perfil', {
                nombrePagina: 'Editar Perfil en DevJobs',
                usuario: req.user.toObject(),
                cerrarSesion: true,
                nombre: req.user.nombre,
                imagen: req.user.imagen,
                mensajes: req.flash()
            });
        }

        next(); // Siguiente middleware
    }
];

//Subir imagen de perfil
exports.subirImagen = async (req, res, next) => {
    upload(req, res, function(error) {
        if(error){
            if(error instanceof multer.MulterError) {
                if(error.code === 'LIMIT_FILE_SIZE') {
                    req.flash('error', 'El archivo es muy grande: Máximo 100kb');
                } else {
                    req.flash('error', error.message);
                }
            } else {
                req.flash('error', error.message);
            }

            res.redirect('/administracion');
            return;
        } else {
            return next();
        }
    });
}


const configuracionMulter = {
    limits: { fileSize: 100000 },

    storage: multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, __dirname+'../../public/uploads/perfiles');
        },
        filename: (req, file, cb) => {
            const extension = file.mimetype.split('/')[1];
            cb(null, `${shortid.generate()}.${extension}`);
        }
    }),

    fileFilter(req, file, cb) {
        if(file.mimetype === 'image/jpeg' || file.mimetype === 'image/png' || file.mimetype === 'image/jpg') {
            cb(null, true);
        } else {
            cb(new Error('Formato No Válido'), false);
        }
    }
};

const upload = multer(configuracionMulter).single('imagen');