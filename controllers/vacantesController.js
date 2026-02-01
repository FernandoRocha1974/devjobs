const mongoose = require('mongoose');
const Vacante = mongoose.model('Vacante');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const shortid = require('shortid');


exports.formularioNuevaVacante = (req, res) => {
    res.render('nueva-vacante', {
        nombrePagina: 'Nueva Vacante',
        tagline: 'Llena el formulario y publica tu vacante',
        cerrarSesion: true,
        nombre: req.user.nombre,
        imagen: req.user.imagen
    });
}

//Agregar nueva vacante a la BD
exports.agregarVacante = async (req, res) => {
    const vacante = new Vacante(req.body);

    //Usuario autor de la vacante
    vacante.autor = req.user._id;    

    //Crear arreglo de habilidades (skills)
    const skills = req.body.skills.split(',');
    vacante.skills = skills;

    //Guardar en la base de datos
    const nuevaVacante = await vacante.save();

    //Redireccionar
    res.redirect(`/vacantes/${nuevaVacante.url}`);
}

//Muestra una vacante
exports.mostrarVacante = async (req, res, next) => {
    const vacante = await Vacante.findOne({ url: req.params.url }).lean().populate('autor');

    // console.log(vacante);

    if (!vacante) return next();

    res.render('vacante', {
        vacante,
        nombrePagina: vacante.titulo,
        barra: true,
        // cerrarSesion: true,
        // nombre: req.user.nombre,
    });
}

//Editar vacante
exports.formularioEditarVacante = async (req, res, next) => {
    const vacante = await Vacante.findOne({ url: req.params.url }).lean();
    if (!vacante) return next();

    res.render('editar-vacante', {
        nombrePagina: `Editar - ${vacante.titulo}`,
        vacante,
        barra: true,
        cerrarSesion: true,
        nombre: req.user.nombre,
        imagen: req.user.imagen
    });
}

//Guardar vacante editada
exports.editarVacante = async (req, res) => {
    const vacanteActualizada = req.body;
    const skills = req.body.skills.split(',');
    vacanteActualizada.skills = skills;
    const vacante = await Vacante.findOneAndUpdate(
        { url: req.params.url },
        vacanteActualizada,
        { new: true, runValidators: true }
    );
    res.redirect(`/vacantes/${vacante.url}`);
}

//Validar y sanitizar los campos de una vacante
exports.validarVacante = [
    body('titulo')
        .notEmpty().withMessage('El Título es Obligatorio')
        .trim()
        .escape(),
    body('empresa')
        .notEmpty().withMessage('La Empresa es Obligatoria')
        .trim()
        .escape(),
    body('ubicacion')
        .notEmpty().withMessage('La Ubicación es Obligatoria')
        .trim()
        .escape(),
    // body('salario')
    //     .notEmpty().withMessage('El Salario es Obligatorio')
    //     .trim()
    //     .escape(),
    body('contrato')
        .notEmpty().withMessage('El Contrato es Obligatorio')
        .trim()
        .escape(),
    body('skills')
        .notEmpty().withMessage('Agrega al menos una habilidad')
        .trim()
        .escape(),
    (req, res, next) => {
        const errores = validationResult(req);

        // console.log(errores);

        if (!errores.isEmpty()) {
            req.flash('error', errores.array().map(error => error.msg));
            
            return res.render('nueva-vacante', {
                nombrePagina: 'Nueva Vacante',
                tagline: 'Llena el formulario y publica tu vacante',
                cerrarSesion: true,
                nombre: req.user.nombre,
                mensajes: req.flash()
            });
        }

        next(); // Siguiente middleware
    }
];


exports.eliminarVacante = async (req, res) => {
    const { id } = req.params;
    
    const vacante = await Vacante.findById(id);

    if (!vacante) {
        return res.status(404).json({ mensaje: 'Vacante no encontrada' });
    }

    if(verificarUsuario(vacante, req.user)) {
        //Todo bien, es el usuario que creo la vacante, eliminar
        await Vacante.findByIdAndDelete(id);
        // await vacante.remove();

        res.status(200).send({ mensaje: 'Vacante eliminada correctamente' });
    } else {
        res.status(403).send({ mensaje: 'Acción no válida' });
    }
    
}

const verificarUsuario = (vacante = {}, usuario = {}) => {
    if(!vacante.autor.equals(usuario._id)) {
        return false;
    }

    return true;
}


//Subir CV del candidato en PDF
exports.subirCV = async (req, res, next) => {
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

            // res.redirect('back');
            res.redirect('/');
            return;
        } else {
            return next();
        }
    });
}


const configuracionMulter = {
    limits: { fileSize: 1000000 },

    storage: multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, __dirname+'../../public/uploads/cv');
        },
        filename: (req, file, cb) => {
            const extension = file.mimetype.split('/')[1];
            cb(null, `${shortid.generate()}.${extension}`);
        }
    }),

    fileFilter(req, file, cb) {
        if(file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Formato No Válido'), false);
        }
    }
};

const upload = multer(configuracionMulter).single('cv');


//Almacenar los candidatos que aplican a una vacante
exports.contactar = async (req, res, next) => {
    const vacante = await Vacante.findOne({ url: req.params.url });
    if (!vacante) return next();

    //Todo bien, construir el nuevo candidato
    const nuevoCandidato = {
        nombre: req.body.nombre,
        email: req.body.email,
        cv: req.file.filename
    };
    //Almacenar en la BD
    vacante.candidatos.push(nuevoCandidato);
    await vacante.save();

    //Mensaje flash y redireccionar
    req.flash('correcto', 'Se envió tu CV correctamente');
    res.redirect('/');
}

//Mostrar los candidatos de una vacante
exports.mostrarCandidatos = async (req, res, next) => {
    const vacante = await Vacante.findById(req.params.id).lean();

    if (!vacante) return next();

    if(vacante.autor != req.user._id.toString()) {
        return next();
    }

    res.render('candidatos', {
        nombrePagina: `Candidatos Vacante - ${vacante.titulo}`,
        cerrarSesion: true,
        nombre: req.user.nombre,
        imagen: req.user.imagen,
        candidatos: vacante.candidatos
    });
}

//Buscador de vacantes
exports.buscarVacantes = async (req, res) => {
    const vacantes = await Vacante.find({
        $text: {
            $search: req.body.q
        }
    }).lean();
    // console.log(vacantes);

    res.render('home', {
        nombrePagina: `Resultados para la búsqueda: ${req.body.q}`,
        barra: true,
        vacantes
    });
}