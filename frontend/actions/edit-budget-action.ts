"use server"

import getToken from "@/src/auth/token"
import { Budget, DraftBudgetSchema, ErrorResponseSchema, SucessSchema } from "@/src/schemas"
import { revalidateTag } from "next/cache"

type ActionStateType = {
    errors: string[]
    success: string
}

export async function editBudgetAction(budgetId:Budget['id'] ,prevState: ActionStateType, formData: FormData){
    
    const budgetData = {
        name: formData.get('name'),
        amount: formData.get('amount')
    }

    const budget = DraftBudgetSchema.safeParse(budgetData)

    if(!budget.success){
        return {
            errors: budget.error.issues.map(error=>error.message),
            success: ''
        }
    }
    const token = getToken()
    const url = `${process.env.API_URL}/budgets/${budgetId}`

    const req = await fetch(url, {
        method: 'PUT',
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

    if(!req.ok){

        const error = ErrorResponseSchema.parse(json)
        return {
            errors: [error.error],
            success: ''
        }
    }

    revalidateTag('all-budgets')
    const success = SucessSchema.parse(json)

    return{
        errors: [],
        success
    }
}