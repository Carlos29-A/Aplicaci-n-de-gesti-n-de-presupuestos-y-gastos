import { Sequelize } from 'sequelize-typescript'
import  dotenv from 'dotenv'

dotenv.config()

export const db = new Sequelize( process.env.DATABASE_URL , {

    //En que carpetas van a estar los modelos
    models: [__dirname + '/../models/**/*'],
    dialectOptions : {
        ssl: {
            require: false
        }
    }
})