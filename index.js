const mongoose = require('mongoose');
require('./config/db');

const express = require('express');
const { engine } = require('express-handlebars');
const path = require('path');
const router = require('./routes');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const connectMongo = require('connect-mongo');
const MongoStore = connectMongo.default || connectMongo.MongoStore;
const bodyParser = require('body-parser');
const flash = require('connect-flash');
const createError = require('http-errors');
const passport = require('./config/passport');


require('dotenv').config({ path: 'variables.env' });

const app = express();

//Habilitar body parser para leer datos de formularios
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Validación de formularios removed

//Habilitar Handlebars como motor de plantillas
app.engine('handlebars', engine({
  defaultLayout: 'layout',
  helpers: require('./helpers/handlebars')
}));
app.set('view engine', 'handlebars');

//Static files
app.use(express.static(path.join(__dirname, 'public')));

app.use(cookieParser());
console.log('MongoStore:', MongoStore);
app.use(session({
  secret: process.env.SECRETO,
  key: process.env.KEY,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.DATABASE_URL })
}));

//Inicializar passport
app.use(passport.initialize());
app.use(passport.session());

//Alertras y flash messages
app.use(flash());

//Crear nuestro propio middleware
app.use((req, res, next) => {
  res.locals.mensajes = req.flash();
  next();
});

app.use('/', router());

//404 pagina no encontrada
app.use((req, res, next) => {
  next(createError(404, 'No Encontrado'));
});

//Administracion de los errores
app.use((error, req, res, next) => {
  res.locals.mensaje = error.message;
  const status = error.status || 500;
  res.locals.status = status;
  res.status(status);
  res.render('error');
});

//Dejar que heroku asigne el puerto
const host = '0.0.0.0';
const port = process.env.PORT || 3000;

// app.listen(process.env.PUERTO, () => {
//   console.log(`El servidor está funcionando en el puerto ${process.env.PUERTO}`);
// });
app.listen(port, host, () => {
  console.log(`El servidor está funcionando en el puerto ${port}`);
});