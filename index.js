// index.js
// 💡 Función: Punto de entrada principal de la aplicación SolUTion App.
// Configura la conexión a MongoDB, las sesiones de Express, el motor EJS, y monta las rutas.

import express from "express"
import session from "express-session" // 👈 Agregamos express-session
import 'dotenv/config' // 👈 Aseguramos la carga de variables de entorno
import rutas from "./routes/rutas.js"
import conectarBD from "./bd/db.js" // 💡 Usaremos 'db.js' para la conexión a MongoDB

const app = express()

// 🔌 Conexión a la Base de Datos (MongoDB/Mongoose)
async function conexion(){
	await conectarBD()
}
conexion()

// ⚙️ Middlewares Globales
app.use(express.urlencoded({extended:true})) // Para parsear datos de formularios
app.set("view engine", "ejs") // Establece EJS como motor de plantillas
app.set('views', './views') // Define la carpeta de vistas (si no está implícita)

// ✅ CONFIGURACIÓN PARA SERVIR ARCHIVOS ESTÁTICOS (IMAGENES, CSS, JS)
// Esto mapea la carpeta 'public' a la ruta raíz '/' para archivos como /img/logo_solution.png
app.use(express.static('public')) 


// 🔐 Configuración de Sesiones
app.use(session({
	secret: process.env.SECRET_SESSION, // Clave secreta definida en .env
	name: "solUTion_session", // Nombre de la cookie de sesión
	resave: false, // Evita guardar si no hay cambios
	saveUninitialized: false, // Evita crear sesiones vacías
	cookie: {
		secure: false, // Usar 'true' si se implementa HTTPS
		maxAge: 1000 * 60 * 60 * 24 // 24 horas
	}
}))

// 🌐 Monta las Rutas definidas en rutas.js
app.use("/", rutas)


// 🚀 Inicio del Servidor
const PORT = process.env.PORT || 3000
app.listen(PORT, function (){
	console.log("Aplicación SolUTion App en http://localhost:"+PORT)
})