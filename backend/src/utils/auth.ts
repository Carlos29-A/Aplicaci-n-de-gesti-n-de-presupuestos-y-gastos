import bcrypt from 'bcrypt'


export async function HashPassword(password: string) {
    const salt = await bcrypt.genSalt(10)
    return await bcrypt.hash(password, salt)
}

export async function checkPassword(password: string, hash: string) {
    return await bcrypt.compare(password, hash)
}