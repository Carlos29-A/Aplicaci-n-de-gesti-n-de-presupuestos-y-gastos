"use server"

import { ErrorResponseSchema, LoginSchema } from "@/src/schemas"
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'


type ActionStateType = {
    errors: string[]
}


export async function authenticate(prevState : ActionStateType, formdata: FormData) {
    
    const loginCredentials = {
        email: formdata.get('email'),
        password: formdata.get('password')
    }
    const auth = LoginSchema.safeParse(loginCredentials)

    if(!auth.success){
        return {
            errors: auth.error.issues.map(error => error.message)
        }
    }

    //Comunicar con nuestro backend

    const url =`${process.env.API_URL}/auth/login`
    //Enviar la peticion a nuestro backend, fecth ya vienen incluido en next
    const req  = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            "email": auth.data.email,
            "password": auth.data.password
        })
    })

    const json = await req.json()

    if(!req.ok){
        
        const {error} = ErrorResponseSchema.parse(json)
        return {
            errors: [error]
        }
    }
    //Setear cookie
    cookies().set({
        name: 'CASHTRACKR_TOKEN',
        value: json,
        httpOnly: true,
        path: '/'
    })

    redirect('/admin')
}
