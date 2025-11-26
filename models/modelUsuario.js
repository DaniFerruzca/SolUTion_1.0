// models/modelUsuario.js
// 💡 Función: Define el esquema de Mongoose para todos los usuarios (incluye campo 'rol').

import mongoose from "mongoose"

const usuarioSchema = new mongoose.Schema({
	nombre: {
		type: String,
		required: true,
		trim: true
	},
    email: { // Usaremos el email como identificador único para el login
        type: String,
        required: true,
        trim: true,
        unique: true
    },
	password: { // Aquí guardaremos el hash de la contraseña
		type: String,
		required: true
	},
    rol: { // Define el rol: 'usuario' (reportante) o 'mantenimiento'
        type: String,
        enum: ['usuario', 'mantenimiento'],
        default: 'usuario'
    }
})

export default mongoose.model("Usuario", usuarioSchema)

// ❗ Nota: Deberás registrar usuarios y personal de mantenimiento manualmente
// o crear una ruta de registro temporal para tener datos.