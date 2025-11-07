import { cache } from "react"
import getToken from "@/src/auth/token"
import { notFound } from "next/navigation"
import { BudgetAPIResponseSchema } from "@/src/schemas"


export const getBudgetById = cache(async (id : string) => {
    const token = getToken()
    const url = `${process.env.API_URL}/budgets/${id}`
    const req = await fetch(url, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    const json = await req.json()
    if(!req.ok){
        notFound()
    }
    const budget = BudgetAPIResponseSchema.parse(json)
    return budget
})