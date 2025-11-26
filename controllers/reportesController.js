// controllers/reportesController.js
// 💡 Función: Lógica para la creación, consulta y gestión de reportes.

import { crearReporte, misReportes, mostrarReportes, actualizarEstadoReporte } from '../bd/reportesBD.js'
import fs from 'fs'; // ✅ CORREGIDO: Importamos 'fs' aquí al inicio.

// --- Vistas de Usuario ---

// Muestra el formulario para crear un reporte
export function mostrarFormularioReporte(req, res) {
    const nombreUsuario = req.session.usuario ? req.session.usuario.nombre : 'Usuario'
    res.render("formularioReporte", { nombreUsuario })
}

// Procesa el formulario y crea un nuevo reporte (ACTUALIZADO)
export async function enviarReporte(req, res) {
    // 1. Extraemos los campos del formulario (req.body)
    const { 
        titulo, 
        descripcion, 
        edificio, 
        salon_lab, 
        fecha_hora_falla, 
        afectados 
    } = req.body

    // 2. Manejo de Multer (Archivo Subido)
    let ruta_foto = req.file ? req.file.path : null

    // 3. Limpieza de ruta de foto (para que sea accesible en el navegador)
    if (ruta_foto) {
        ruta_foto = ruta_foto.replace('public', '') 
        ruta_foto = ruta_foto.replace(/\\/g, '/') 
    }
    
    // 4. Datos del usuario de la sesión
    const id_usuario = req.session.usuario.id 

    try {
        // 5. Preparar el objeto de datos completo
        const reporteData = {
            titulo, 
            descripcion, 
            edificio, 
            salon_lab, 
            fecha_hora_falla, 
            afectados,
            ruta_foto, // Ruta de la foto o null
            id_usuario
        }

        const respuestaMongo = await crearReporte(reporteData)
        
        console.log("✅ Reporte guardado con ID:", respuestaMongo._id)

        // 6. Enviar la respuesta de éxito
        res.render("respuesta", { 
            titulo: "Reporte Enviado", 
            mensaje: "Tu reporte ha sido registrado y será atendido. Recibirás actualizaciones sobre su estado.",
            nombre: `Título: ${titulo}`, 
            edad: `Ubicación: ${edificio}, ${salon_lab}`
        })
    } catch (error) {
        // 7. Manejo de errores (Mongoose, Multer, etc.)
        console.error("❌ Error al guardar reporte:", error.message || error)
        
        // Si hay un archivo subido y falla la DB, intentar eliminarlo para evitar archivos huérfanos
        if (req.file) {
            fs.unlink(req.file.path, (err) => {
                if (err) console.error("Error al eliminar archivo fallido:", err);
            });
        }
        
        res.render("respuesta", { 
            titulo: "Error de Registro", 
            mensaje: "Hubo un error al procesar tu reporte. Por favor, verifica que todos los campos sean válidos.",
            nombre: "Detalle:",
            edad: error.message
        })
    }
}

// Muestra la lista de reportes del usuario actual
export async function mostrarMisReportes(req, res) {
    const id_usuario = req.session.usuario.id
    try {
        const reportes = await misReportes(id_usuario)
        res.render("misReportes", { reportes, nombreUsuario: req.session.usuario.nombre })
    } catch (error) {
        console.error("Error al obtener mis reportes:", error)
        res.render("misReportes", { reportes: [], nombreUsuario: req.session.usuario.nombre })
    }
}

// Muestra el perfil del usuario (genérico para ambos roles)
export function mostrarPerfil(req, res) {
    const datosSesion = req.session.rol === 'usuario' ? req.session.usuario : req.session.mantenimiento
    res.render("perfil", { datos: datosSesion, rol: req.session.rol })
}

// --- Vistas de Mantenimiento ---

// Muestra todos los reportes recibidos (para Mantenimiento)
export async function verReportesRecibidos(req, res) {
    try {
        const reportes = await mostrarReportes()
        const nombreMantenimiento = req.session.mantenimiento ? req.session.mantenimiento.nombre : 'Mantenimiento'
        res.render("reportesRecibidos", { reportes, nombreMantenimiento })
    } catch (error) {
        console.error("Error al obtener reportes recibidos:", error)
        res.render("reportesRecibidos", { reportes: [], nombreMantenimiento: req.session.mantenimiento.nombre })
    }
}

// Actualiza el estado de un reporte
export async function actualizarEstado(req, res) {
    const { id_reporte, estado } = req.body
    try {
        await actualizarEstadoReporte({ id_reporte, estado })
        res.redirect("/reportes-recibidos")
    } catch (error) {
        console.error("Error al actualizar estado:", error)
        res.redirect("/reportes-recibidos")
    }
}