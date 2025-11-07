"use server"

import getToken from "@/src/auth/token"
import { Budget, ErrorResponseSchema, PasswordValidationSchema, SucessSchema } from "@/src/schemas"
import { revalidatePath } from "next/cache"

type DeleteBudgetActionProps = {
    errors: string[]
    success: string
}

export async function deleteBudgetAction(budgetId : Budget['id']  ,prevState : DeleteBudgetActionProps,formData: FormData) {
    
    const currentPassword = PasswordValidationSchema.safeParse(formData.get('password'))

    if(!currentPassword.success){
        return {
            errors: currentPassword.error.issues.map(issue => issue.message),
            success: ''
        }
    }

    //Comprobar password

    const checkPasswordUrl = `${process.env.API_URL}/auth/check-password`
    const token = getToken()
    const checkPasswordReq = await fetch(checkPasswordUrl, {
        method: 'POST',
        headers :{
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({password: currentPassword.data})
    })
    const checkPasswordJson = await checkPasswordReq.json()
    if(!checkPasswordReq.ok){
        const error = ErrorResponseSchema.parse(checkPasswordJson)
        return {
            errors: [error.error],
            success: ''
        }
    }
    //Eliminar Presupuesto
    const deleteBudgetUrl = `${process.env.API_URL}/budgets/${budgetId}`
    const deleteBudgetReq = await fetch(deleteBudgetUrl, {
        method: 'DELETE',
        headers:{
            'Authorization': `Bearer ${token}`
        }
    })
    const deleteBudgetJson = await deleteBudgetReq.json()
   
    if(!deleteBudgetReq.ok){
        const error = ErrorResponseSchema.parse(deleteBudgetJson)
        return {
            errors: [error.error],
            success: ''
        }
    }
    revalidatePath('/admin')
    const success = SucessSchema.parse(deleteBudgetJson)
    
    return {
        errors: [],
        success
    }
}