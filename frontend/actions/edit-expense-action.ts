"use server"

import getToken from "@/src/auth/token"
import { Budget, DraftExpenseSchema, ErrorResponseSchema, Expense, SucessSchema } from "@/src/schemas"
import { revalidatePath } from "next/cache"

type BudgetAndExpenseIdType= {
    budgetId: Budget['id']
    expenseId: Expense['id']
}

type ActionStateType = {
    errors: string[]
    success: string
}

export const editExpenseAction = async ({budgetId,expenseId}: BudgetAndExpenseIdType,prevState: ActionStateType,formData: FormData) => {
    
    const expense = DraftExpenseSchema.safeParse({
        name: formData.get('name')!,
        amount: formData.get('amount')!
    })

    if(!expense.success){
        return {
            errors: expense.error.issues.map(issue => issue.message),
            success: ''
        }
    }
    const token = getToken()
    const url = `${process.env.API_URL}/budgets/${budgetId}/expenses/${expenseId}`
    const req = await fetch(url, {
        method: 'PUT',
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
    if(!req.ok) {
        const {error} = ErrorResponseSchema.parse(json)
        return{
            errors: [error],
            success: ''
        }
    }
    const success = SucessSchema.parse(json)

    revalidatePath(`/admin/budgets/${budgetId}`)
    return{
        errors:[],
        success
    }
}
