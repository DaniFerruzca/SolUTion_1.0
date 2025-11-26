// routes/rutas.js
// 💡 Función: Define todas las rutas de la aplicación SolUTion App,
// integrando Multer para manejar la subida de archivos en el formulario de reportes.

import { Router } from "express"
import multer from 'multer' // 👈 NECESARIO para manejar 'multipart/form-data'
import * as authController from "../controllers/authController.js"
import * as reportesController from "../controllers/reportesController.js"
import { requiereLogin, requiereRolUsuario, requiereRolMantenimiento } from "../middlewares/authMiddleware.js"

const router = Router()

// --- CONFIGURACIÓN DE MULTER (Almacenamiento de Archivos) ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // La carpeta donde se guardarán las fotos (debe existir)
        cb(null, 'public/uploads/') 
    },
    filename: (req, file, cb) => {
        // Genera un nombre único usando la fecha y la extensión original
        const ext = file.originalname.split('.').pop()
        cb(null, Date.now() + '-' + file.fieldname + '.' + ext)
    }
})

// Configuración de Multer: Limita el tamaño del archivo y acepta solo imágenes
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // Límite de 5MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true)
        } else {
            cb(new Error('Tipo de archivo no permitido. Solo se aceptan imágenes.'), false)
        }
    }
})
// -----------------------------------------------------------


// --- Rutas Públicas y de Autenticación ---

// Inicio (Redirige según el rol si hay sesión activa)
router.get("/", function(req, res){
	if (req.session.rol === 'usuario') return res.redirect("/formulario-reporte")
	if (req.session.rol === 'mantenimiento') return res.redirect("/reportes-recibidos")

	res.render("home", { titulo: "Bienvenido a SolUTion App" })
})

// Login Usuario
router.get("/login-usuario", authController.mostrarLoginUsuario)
router.post("/login-usuario", authController.loginUsuario)

// Login Mantenimiento
router.get("/login-mantenimiento", authController.mostrarLoginMantenimiento)
router.post("/login-mantenimiento", authController.loginMantenimiento)

// Cerrar Sesión
router.get("/logout", authController.cerrarSesion)


// --- Rutas Protegidas de Usuario ---

// Formulario de Reporte (GET)
router.get("/formulario-reporte", requiereRolUsuario, reportesController.mostrarFormularioReporte)

// Formulario de Reporte (POST - Con Subida de Archivo)
// 💡 La función 'upload.single('foto')' se ejecuta ANTES que el controlador
router.post(
    "/formulario-reporte", 
    requiereRolUsuario, 
    upload.single('foto'), // 👈 Middleware de Multer, procesa el campo 'foto'
    reportesController.enviarReporte
)

// Mis Reportes (Usuario)
router.get("/mis-reportes", requiereRolUsuario, reportesController.mostrarMisReportes)


// --- Rutas Protegidas de Mantenimiento ---

// Reportes Recibidos (Mantenimiento)
router.get("/reportes-recibidos", requiereRolMantenimiento, reportesController.verReportesRecibidos)
// Actualizar Estado del Reporte (Mantenimiento)
router.post("/actualizar-estado", requiereRolMantenimiento, reportesController.actualizarEstado)


// --- Rutas Comunes Protegidas ---

// Perfil (para ambos roles)
router.get("/perfil", requiereLogin, reportesController.mostrarPerfil)

export default router