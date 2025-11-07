import ProgressBar from "@/components/budgets/ProgressBar"
import AddExpenseButton from "@/components/expenses/AddExpenseButton"
import ExpenseMenu from "@/components/expenses/ExpensesMenu"
import Amount from "@/components/ui/Amount"
import ModalContainer from "@/components/ui/ModalContainer"
import { getBudgetById } from "@/src/services/budgets"
import { formatCurrency, formatDate } from "@/src/utils"
import { Metadata } from "next"


export async function generateMetadata({params}: {params: {id: string}}) : Promise<Metadata>{
    const budget = await getBudgetById(params.id)
    return {
        title: `CashTrackr - ${budget.name}`,
        description: `Ver presupuesto: ${budget.name}`
    }
}


export default async function BudgetDetailsPage({params} : {params: {id: string}}) {
    const budget = await getBudgetById(params.id)

    const totalSpent = budget.expenses.reduce((total, expense)=> +expense.amount + total,0 )
    const totalAvailable = +budget.amount - totalSpent

    const percentage = +((totalSpent / +budget.amount) *100).toFixed(2)

    return (
        <>
            <div className='flex justify-between items-center'>
                <div>
                    <h1 className="font-black text-4xl text-purple-950">{budget.name}</h1>
                    <p className="text-xl font-bold">Administra tus {''} <span className="text-amber-500">gastos</span></p>
                </div>
                <AddExpenseButton/>
            </div>
            {budget.expenses.length ? (
                <>


                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <ProgressBar percentage={percentage}/>
                        </div>
                        <div className="flex flex-col gap-2 justify-center items-center md:items-start">
                            <Amount
                                label="Presupuesto"
                                amount={+budget.amount}                      
                            />
                            <Amount
                                label="Disponible"
                                amount={totalAvailable}                      
                            />
                            <Amount
                                label="Gastado"
                                amount={totalSpent}                      
                            />
                        </div>
                    </div>

                    <h1 className="font-black text-4xl text-purple-950 mt-10">
                        Gastos en este presupuesto
                    </h1>
                    <ul role="list" className="divide-y divide-gray-300 border shadow-lg mt-10 ">
                        {budget.expenses.map((expense) => (
                            <li key={expense.id} className="flex justify-between gap-x-6 p-5">
                                <div className="flex min-w-0 gap-x-4">
                                    <div className="min-w-0 flex-auto space-y-2">
                                        <p className="text-2xl font-semibold text-gray-900">
                                            {expense.name}
                                        </p>
                                        <p className="text-xl font-bold text-amber-500">
                                            {formatCurrency(+expense.amount)}
                                        </p>
                                        <p className='text-gray-500  text-sm'>
                                            Agregado : {''}
                                            <span className="text-gray-500 font-bold">{formatDate(expense.createdAt)}</span>
                                        </p>
                                    </div>
                                </div>
                                <ExpenseMenu expenseId={expense.id}/>
                            </li>
                        ))}
                    </ul>
                </>
            ): (
                <p className="text-xl font-bold text-center py-20">No hay gastos aún</p>
            ) }


            <ModalContainer/>
        </>
    )
}
