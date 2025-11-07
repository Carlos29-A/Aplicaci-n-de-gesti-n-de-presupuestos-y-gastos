import { body, param, validationResult } from 'express-validator'
import type { Request, Response, NextFunction } from 'express'
import Expense from '../models/Expense'

declare global{
    namespace Express{
        interface Request{
            expense?: Expense 
        }
    }
}

export const validateExpenseInput = async (req: Request, res: Response, next: NextFunction) => {
    await body('name')
            .notEmpty().withMessage('El nombre del gasto no puede ir vacio').run(req)
    await body('amount')
            .notEmpty().withMessage('La Cantidad del gasto no puede ir vacio')
            .isNumeric().withMessage('Cantidad no valida')
            .custom(value => value > 0).withMessage('presuesto debe mayor a 0').run(req)
    next()
}

export const validateExpenseId = async (req: Request, res: Response, next: NextFunction) => {
    await param('expenseId').isInt().custom(value => value > 0).withMessage('Id no válido').run(req)
    let errors = validationResult(req)
    if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() })
    }
    next()
}
export const validateExpenseExist = async (req : Request, res : Response, next : NextFunction) => {
    try{
        const { expenseId } = req.params
        const expense = await Expense.findByPk(expenseId)
        
        if(!expense){
            const error = new Error('Gasto no encontrado')
            return res.status(404).json({error : error.message})
        }
        
        req.expense = expense
        //vaya al siguiente middleware
        next()
    }catch(error){
            res.status(500).json({error: 'Hubo un error'})
    }
}

export const belongsToBudget = async (req : Request, res : Response, next : NextFunction) => {
    
    if(req.budget.id !== req.expense.budgetId) {
        const error = new Error('Gasto no pertenece al presupuesto')
        return res.status(403).json({error : error.message})
    }
    next()
}