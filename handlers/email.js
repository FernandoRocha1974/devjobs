const emailConfig = require('../config/email');
const nodemailer = require('nodemailer');
const hbs = require('nodemailer-express-handlebars');
const path = require('path');
const util = require('util');

var transport = nodemailer.createTransport({
  host: emailConfig.host,
  port: emailConfig.port,
  auth: {
    user: emailConfig.user,
    pass: emailConfig.pass
  }
});

//Utiliando handlebars para el template de emails
transport.use('compile', hbs({
    viewEngine: {
        extname: '.handlebars',
        partialsDir: path.resolve(__dirname, '../views/emails'),
        layoutsDir: path.resolve(__dirname, '../views/emails'),
        defaultLayout: false
    },
    viewPath: path.resolve(__dirname, '../views/emails'),
    extName: '.handlebars'
}));


exports.enviar = async(opciones) => {

    const opcionesEmail = {
        from: 'DevJobs <no-reply@devjobs.com>',
        to: opciones.usuario.email,
        subject: opciones.subject,
        template: opciones.archivo,
        context: {
            nombre: opciones.usuario.nombre,
            resetUrl: opciones.resetUrl
        }
    }

    const enviarEmail = util.promisify(transport.sendMail, transport);
    return enviarEmail.call(transport, opcionesEmail);
}
        

