import {Router} from 'express'
import { body, param } from 'express-validator'
import { BudgetController } from '../controllers/BudgetControllers'
import { handleInputErrors } from '../middleware/validation'
import { hasAccess, validateBudgetExist, validateBudgetId, validateBudgetInput } from '../middleware/budget'
import { ExpensesController } from '../controllers/ExpenseController'
import { belongsToBudget, validateExpenseExist, validateExpenseId, validateExpenseInput } from '../middleware/expense'
import { authenticate } from '../middleware/auth'

const router = Router()

//Proteger todos metodos que tiene este router
router.use(authenticate) //req.user

router.param('budgetId', validateBudgetId)
router.param('budgetId', validateBudgetExist) //req.budget
router.param('budgetId', hasAccess)

router.param('expenseId', validateExpenseId)
router.param('expenseId', validateExpenseExist)
router.param('expenseId', belongsToBudget)

router.get('/', BudgetController.getAll)

router.post('/', 
    validateBudgetInput,
    handleInputErrors,
    BudgetController.create)

router.get('/:budgetId', BudgetController.getById)

router.put('/:budgetId', 
    validateBudgetInput,
    handleInputErrors,
    BudgetController.updateById)

router.delete('/:budgetId', BudgetController.deleteById)


/**Routes for expenses */
router.get('/:budgetId/expenses', ExpensesController.getAll)
router.post('/:budgetId/expenses', 
    validateExpenseInput,
    handleInputErrors,
    ExpensesController.create)
router.get('/:budgetId/expenses/:expenseId', ExpensesController.getById)
router.put('/:budgetId/expenses/:expenseId', 
    validateExpenseInput,
    handleInputErrors,
    ExpensesController.updateById)
router.delete('/:budgetId/expenses/:expenseId', ExpensesController.deleteById)


export default router