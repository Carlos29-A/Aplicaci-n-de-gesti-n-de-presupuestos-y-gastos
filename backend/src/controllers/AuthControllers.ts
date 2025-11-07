import type { Request, Response } from "express"
import User from "../models/User"
import { checkPassword, HashPassword } from "../utils/auth"
import { generarToken } from "../utils/token"
import { AuthEmail } from "../emails/AuthEmail"
import { generateJWT } from "../utils/jwt"

export class AuthController {
    static createAccount = async (req : Request, res :  Response ) => {

        const { email, password } = req.body

        //Prevenir duplicados
        const userExists = await User.findOne({where : { email }})
        if(userExists){
            const error = new Error('Un usuario con ese email ya esta registrado')
            return res.status(409).json({error: error.message})
        }
        try{

            const user = new User(req.body)
            user.password = await HashPassword(password)
            user.token = generarToken()
            await user.save()

            //Enviar el email
            await AuthEmail.sendConfirmationEmail({
                name: user.name,
                email: user.email,
                token: user.token
            })

            res.json('Cuenta Creada Correctamente')

        }catch(error){
            res.status(500).json({error: 'Hubo un error'})
        }
        
    }
    static confirmAccount = async (req : Request, res :  Response ) => {
        const { token } = req.body

        //Buscar en la base de datos
        const user= await User.findOne({
            where: {
                token
            }
        })
        if(!user){
            const error = new Error('Token no válido')
            return res.status(401).json({error: error.message})
        }
        user.confirmed = true
        user.token = ''
        await user.save()
        res.json("Cuenta Confirmada Correctamente")
        
    }
    static login = async (req : Request, res :  Response ) => {
        const { email, password } = req.body

        //Revisar que el usuario exista
        const user = await User.findOne({where : { email }})
        if(!user){
            const error = new Error('Usuario no encontrado')
            return res.status(404).json({error: error.message})
        }
        //Si ha confirmado su cuenta
        if(!user.confirmed){
            const error = new Error('La cuente no ha sido confirmada')
            return res.status(403).json({error: error.message})
        }
        //Revisar el password es correcto
        const isPasswordCorrect = await checkPassword(password, user.password)
        if(!isPasswordCorrect){
            const error = new Error('Password Inconrrecto')
            return res.status(401).json({error: error.message})
        }

        const token = generateJWT(user.id)
        res.json(token)
    }
    static forgotPassword = async (req : Request, res :  Response ) => {
        
        //Identificar si el usuario existe
        const { email } = req.body

        //Revisar que el usuario exista
        const user = await User.findOne({where : { email }})
        if(!user){
            const error = new Error('Usuario no encontrado')
            return res.status(404).json({error: error.message})
        }
        user.token = generarToken()
        await user.save()

        await AuthEmail.sendPsswordResetToken({
            name: user.name,
            email: user.email,
            token: user.token
        })

        res.json('Revisa tu Email para instrucciones')

    }
    static validateToken = async (req : Request, res :  Response ) => {
        const { token } = req.body
        
        const tokenExists = await User.findOne({where: {token}})
        
        if(!tokenExists){
            const error= new Error('Token no válido')
            return res.status(404).json({error: error.message})
        }
        res.json('token valido, asigna un nuevo password')
    
    }
    static resetPasswordWithToken = async (req : Request, res :  Response ) => {
        const { token} = req.params
        const { password } = req.body
        
        const user = await User.findOne({where: {token}})
        
        if(!user){
            const error= new Error('Token no válido')
            return res.status(404).json({error: error.message})
        }
        //Asignar el nuevo password
        user.password = await HashPassword(password)
        user.token = ''

        await user.save() 

        res.json("El password se cambio correctamente")
    }
    static user = async (req : Request, res :  Response ) => {
        res.json(req.user)
    }
    static updateCurrentUserPassword = async (req : Request, res :  Response ) => {
        const { current_password, password } = req.body

        const { id } = req.user

        const user= await User.findByPk(id)
        //Comprobar si el password actual esta bien
        const isPasswordCorrect = await checkPassword(current_password, user.password)
        
        if(!isPasswordCorrect){
            const error = new Error('El password actual es incorrecto')
            res.status(401).json({error: error.message})
        }
        user.password = await HashPassword(password)

        await user.save()

        res.json('El password se modifico correctamente')

    }
    static checkPassword = async (req : Request, res :  Response ) => {
        const { password } = req.body

        const { id } = req.user

        const user= await User.findByPk(id)
        //Comprobar si el password actual esta bien
        const isPasswordCorrect = await checkPassword(password, user.password)
        
        if(!isPasswordCorrect){
            const error = new Error('El password actual es incorrecto')
            res.status(401).json({error: error.message})
        }
        res.json('Password Correcto')
    }

    static updateCurrentUser = async (req: Request, res: Response) => {
        const { name , email} = req.body
        
        try{
            const isEmailUnique = await User.findOne({where: {email}})
            //Comprobar si el email es único
            if(isEmailUnique && isEmailUnique.id !== req.user.id){
                const error = new Error('El email ya esta en uso por otro usuario')
                return res.status(409).json({error: error.message})
            }
            req.user.email = email
            req.user.name = name
            await req.user.save()
            return res.json('El usuario se actualizo correctamente')        
        }catch(error){
            return res.status(500).json({error: 'Hubo un error'})
        }
    }
}