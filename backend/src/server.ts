import express from 'express' 
import colors from 'colors'
import morgan from 'morgan'
import { db } from './config/db'
import BudgetRoute from './routes/budgetRoute'
import AuthRoute from './routes/authRouter'


async function connecDB() {
    try{
        await db.authenticate()
        //Sincroniza los cambios que hacemos en los modelos y genera las tablas
        db.sync()
        console.log(colors.blue.bold('Conexión exitosa a la BD'))
    }catch(error){
        //console.log(error)
        console.log(colors.red.bold('Fallo la conexión a la BD'))
    }
}

connecDB()

const app = express()

app.use(morgan('dev'))

app.use(express.json())

app.use('/api/budgets', BudgetRoute)
app.use('/api/auth', AuthRoute)

export default app