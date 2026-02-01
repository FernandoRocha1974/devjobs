const express = require('express');
const router = express.Router();
const homeController = require('../controllers/homeController');
const vacantesController = require('../controllers/vacantesController');
const usuariosController = require('../controllers/usuariosController');
const authController = require('../controllers/authController');


module.exports = () => {
    router.get('/', homeController.mostrarTrabajos);

    //Crear nueva vacante
    router.get('/vacantes/nueva', 
        authController.verificarUsuario,    
        vacantesController.formularioNuevaVacante
    );
    router.post('/vacantes/nueva',
        authController.verificarUsuario, 
        vacantesController.validarVacante,
        vacantesController.agregarVacante
    );

    //Mostrar vacante
    router.get('/vacantes/:url', vacantesController.mostrarVacante);

    //Editar vacante
    router.get('/vacantes/editar/:url', 
        authController.verificarUsuario,
        vacantesController.formularioEditarVacante
    );
    router.post('/vacantes/editar/:url', 
        authController.verificarUsuario,
        vacantesController.validarVacante,
        vacantesController.editarVacante
    );

    //Eliminar vacante
    router.delete('/vacantes/eliminar/:id', 
        authController.verificarUsuario,
        vacantesController.eliminarVacante
    );  

    //Crear cuenta
    router.get('/crear-cuenta', usuariosController.formCrearCuenta);
    router.post('/crear-cuenta',
            usuariosController.validarRegistro, 
            usuariosController.crearUsuario);

    //Autenticar usuario
    router.get('/iniciar-sesion', usuariosController.formIniciarSesion); 
    router.post('/iniciar-sesion', authController.autenticarUsuario);   
    router.get('/cerrar-sesion', 
        authController.verificarUsuario,
        authController.cerrarSesion
    );

    //Restablecer contraseña (Email)
    router.get('/reestablecer-password', authController.formRestablecerPassword);
    router.post('/reestablecer-password', authController.enviarToken);
    //Restablecer contraseña (Guardar nueva contraseña)
    router.get('/reestablecer-password/:token', authController.restablecerPassword);
    router.post('/reestablecer-password/:token', authController.guardarPassword);

    
    //Panel de administración
    router.get('/administracion', 
        authController.verificarUsuario,
        authController.mostrarPanel
    );

    //Editar perfil
    router.get('/editar-perfil', 
        authController.verificarUsuario,
        usuariosController.formEditarPerfil
    );
    router.post('/editar-perfil', 
        authController.verificarUsuario,
        usuariosController.validarPerfil,
        usuariosController.subirImagen,
        usuariosController.editarPerfil
    );


    //recibir mensajes de candidatos
    router.post('/vacantes/:url', 
        vacantesController.subirCV, 
        vacantesController.contactar);

    //Mostrar candidatos por vacante
    router.get('/candidatos/:id', 
        authController.verificarUsuario,
        vacantesController.mostrarCandidatos
    );    

    //Buscador de vacantes
    router.post('/buscador', vacantesController.buscarVacantes);

    return router;
}