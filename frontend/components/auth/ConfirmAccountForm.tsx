"use client"

import { useEffect, useState } from 'react'
import { useFormState } from 'react-dom'
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'
import { confirmAccount } from '@/actions/confirm-account-action'
import {PinInput, PinInputField} from '@chakra-ui/pin-input'

export default function ConfirmAccountForm() {

    const router = useRouter()
    const [isComplete, setIsComplete] = useState(false)
    const [token, setToken] = useState('')

    //generar una funcion y le pasamos datos adicionales
    const confirmAccountWithToken = confirmAccount.bind(null, token)
    const [state, dispatch] = useFormState(confirmAccountWithToken, {
        errors : [],
        success: ''
    })
    //3
    useEffect(() => {
        if(isComplete){
            dispatch()
        }
    },[isComplete])


    useEffect(() => {
        if(state.errors){
            state.errors.forEach(error => {
                toast.error(error)
            })
        }
        if(state.success){
            toast.success(state.success, {
                onClose: () => {
                    router.push('/auth/login')
                }
            })
        }
    }, [state])

    //1
    const handleChange = (token: string) => {
        setIsComplete(false)
        setToken(token)
    }
    //2
    const handleComplete = () => {
        setIsComplete(true)
    }

    return (
        <>  
            <div className='flex justify-center gap-5 my-10'>

                
                <PinInput
                    value={token}
                    onChange={handleChange}
                    onComplete={handleComplete}
                >
                    <PinInputField  className='h-10 w-10 border border-gray-300 shadow rounded-lg  placeholder-white text-center'/>
                    <PinInputField  className='h-10 w-10 border border-gray-300 shadow rounded-lg  placeholder-white text-center'/>
                    <PinInputField  className='h-10 w-10 border border-gray-300 shadow rounded-lg  placeholder-white text-center'/>
                    <PinInputField  className='h-10 w-10 border border-gray-300 shadow rounded-lg  placeholder-white text-center'/>
                    <PinInputField  className='h-10 w-10 border border-gray-300 shadow rounded-lg  placeholder-white text-center'/>
                    <PinInputField  className='h-10 w-10 border border-gray-300 shadow rounded-lg  placeholder-white text-center'/>
                </PinInput>
            </div>
        </>
        
    )
}
