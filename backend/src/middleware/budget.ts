import { NextFunction, Request, Response } from "express";
import { param, validationResult, body } from "express-validator";
import Budget from "../models/Budget";

declare global{
    namespace Express{
        interface Request{
            budget: Budget 
        }
    }
}

export const validateBudgetId = async (req : Request, res : Response, next : NextFunction) => {

    await param('budgetId')
        .isInt().withMessage('ID no válido')
        .custom(value => value> 0).withMessage('El id no es negativo')
        .run(req)
    let errors = validationResult(req)
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() })
        }
    next()
}

export const validateBudgetExist = async (req : Request, res : Response, next : NextFunction) => {
    try{
        const { budgetId } = req.params
        const budget = await Budget.findByPk(budgetId)
        
        if(!budget){
            const error = new Error('presupuesto no encontrado')
            return res.status(404).json({error : error.message})
        }
        
        req.budget = budget

        //vaya al siguiente middleware
        next()
    }catch(error){
            res.status(500).json({error: 'Hubo un error'})
    }
}
export const validateBudgetInput =async (req : Request, res : Response, next : NextFunction) => {
   
    await body('name')
            .notEmpty().withMessage('El nombre del presupuesto no puede ir vacio').run(req)
    await body('amount')
            .notEmpty().withMessage('La Cantidad del presupuesto no puede ir vacio')
            .isNumeric().withMessage('Cantidad no valida')
            .custom(value => value > 0).withMessage('presuesto debe mayor a 0').run(req)
    next()
}

export function hasAccess(req: Request, res: Response, next: NextFunction) {

    if(req.budget.userId !== req.user.id){
        const error = new Error('Acción no valida')
        return res.status(401).json({error: error.message})
    }
    next()
}