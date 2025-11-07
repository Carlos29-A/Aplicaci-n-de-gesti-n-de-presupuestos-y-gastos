"use server"

import { DraftBudgetSchema, SucessSchema } from "@/src/schemas"
import getToken from "@/src/auth/token"
import { revalidateTag } from "next/cache"

type ActionStateType = {
    errors: string[]
    success: string
}

export async function createBudgetAction(prevState: ActionStateType, formData : FormData) {

     const budget = DraftBudgetSchema.safeParse({
        name: formData.get('name'),
        amount: formData.get('amount')
    })
    if (!budget.success) {
        return {
            errors: budget.error.issues.map(issue => issue.message),
            success: ''
        }
    }

    const token = getToken()

    const url = `${process.env.API_URL}/budgets`
    //Enviar la peticion a nuestro backend
    const req = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            name: budget.data.name,
            amount: budget.data.amount
        })
    })

    const json = await req.json()

    const success = SucessSchema.parse(json)
    revalidateTag('all-budgets')



    return {
        errors: [],
        success
    }
}