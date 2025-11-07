export function formatCurrency(amount: number) {
    return new Intl.NumberFormat('es-PE', {
        style: 'currency',
        currency: 'PEN'
    }).format(amount)
}

export function formatDate(isString: string){
    const date = new Date(isString)

    const formatter = new Intl.DateTimeFormat('es-ES', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    })
    return formatter.format(date)
}