import {Table, Column, Model, DataType, ForeignKey, BelongsTo, AllowNull} from 'sequelize-typescript'
import Budget from './Budget'


@Table({
    tableName: 'expenses'
})

class Expense extends Model {
    @AllowNull(false)
    @Column({
        type: DataType.STRING
    })
    declare name: string
    @AllowNull(false)
    @Column({
        type: DataType.DECIMAL
    })
    declare amount: number

    // nos da el foreing Key en la tabla
    @ForeignKey(()=> Budget)
    declare budgetId: number

    //Este gasto pertenece  a un Budget
    // nos permite Expense.budget
    @BelongsTo(() => Budget)
    declare budget: Budget

}

export default Expense