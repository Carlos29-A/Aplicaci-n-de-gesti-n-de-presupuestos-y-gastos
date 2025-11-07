"use server"

import { ErrorResponseSchema, RegisterSchema, SucessSchema } from "@/src/schemas"


type ActionStateType ={
    errors: string[]
    success: string
} 

export async function register(prevState : ActionStateType,formData : FormData) {
    const registerFormData = {
        email: formData.get('email'),
        name : formData.get('name'),
        password : formData.get('password'),
        password_confirmation: formData.get('password_confirmation')
    }
    
    // validar
    const register = RegisterSchema.safeParse(registerFormData)

    if (!register.success) {    
        const errors = register.error.issues.map(error => error.message)
        return {
            errors,
            success: prevState.success
        }
    }
    //Registrar al usuario
    const url =`${process.env.API_URL}/auth/create-account`
    //Enviar la peticion a nuestro backend, fecth ya vienen incluido en next
    const req  = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            name: register.data.name,
            password: register.data.password,
            email : register.data.email
        })
    })

    const json = await req.json()
    if(req.status === 409){
        const error = ErrorResponseSchema.parse(json)

        return {
            success: '',
            errors: [error.error]
        }
    }


    const success = SucessSchema.parse(json)

    
    return{
        errors: [],
        success
    }
    
}