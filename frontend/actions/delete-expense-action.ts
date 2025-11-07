"use server"

import getToken from "@/src/auth/token"
import { ErrorResponseSchema, SucessSchema } from "@/src/schemas"
import { revalidatePath } from "next/cache"

type ActionStateType = {
    errors: string[]
}
type BudgetAndExpenseId = {
    budgetId: number
    expenseId: number
}

export const deleteExpenseAction = async ({budgetId,expenseId}: BudgetAndExpenseId,prevState: ActionStateType) => {
    //obtener el token
    const token = getToken()
    const url = `${process.env.API_URL}/budgets/${budgetId}/expenses/${expenseId}`
    const req = await fetch(url, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
        }
    })
    const json = await req.json()
    if(!req.ok){
        const {error} = ErrorResponseSchema.parse(json)
        return {
            errors: [error],
            success: ''
        }
    }
    revalidatePath(`/admin/budgets/${budgetId}`)
    const success = SucessSchema.parse(json)
    
    return {
        errors: [],
        success: success
    }
}