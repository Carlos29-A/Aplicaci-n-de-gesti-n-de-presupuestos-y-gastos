"use server"

import { ErrorResponseSchema, SucessSchema, tokenSchema } from "@/src/schemas"

type ActionStateType= {
    errors : string[],
    success:string
}

export async function confirmAccount(token :string, prevState : ActionStateType) {
    
    const confirmToken = tokenSchema.safeParse(token)
    if(!confirmToken.success){
        return{
            errors : confirmToken.error.issues.map(error => error.message),
            success : ''
        }
    }
    
    //Ya que estamos seguro que es un token,enviar al backend
    //Registrar al usuario
    const url =`${process.env.API_URL}/auth/confirm-account`
    //Enviar la peticion a nuestro backend, fecth ya vienen incluido en next
    const req  = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            "token": confirmToken.data
        })
    })

    const json = await req.json()

    if(!req.ok){

        const {error} = ErrorResponseSchema.parse(json)
        return {
            errors: [error],
            success: ''
        }
    }

    const success = SucessSchema.parse(json)

    return {
        errors: [],
        success
    }
}