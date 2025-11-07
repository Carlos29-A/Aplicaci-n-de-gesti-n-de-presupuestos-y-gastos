"use server"

import getToken from "@/src/auth/token"
import { DraftExpenseSchema, ErrorResponseSchema, SucessSchema } from "@/src/schemas"
import { revalidatePath } from "next/cache"

type ActionStateType ={
    errors: string[]
    success: string
}

export default async function createExpenseAction(budgetId: number ,prevState: ActionStateType, formData : FormData) {
    
    
    const expenseData = {
        name: formData.get('name'),
        amount: formData.get('amount')
    }
    const expense = DraftExpenseSchema.safeParse(expenseData)

    if(!expense.success){
        return {
            errors: expense.error.issues.map(error => error.message),
            success: ''
        }
    }

    //Generar gasto
    const token = getToken()
    const url = `${process.env.API_URL}/budgets/${budgetId}/expenses`
    const req = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            name: expense.data.name,
            amount: expense.data.amount
        })
    })

    const json = await req.json()

    if(!req.ok){
        const { error } = ErrorResponseSchema.parse(json)
        return {
            errors: [error],
            success: ''
        }
    }
    const success = SucessSchema.parse(json)
    revalidatePath(`/admin/budgets/${budgetId}`)


    return {
        errors: [],
        success
    }
}