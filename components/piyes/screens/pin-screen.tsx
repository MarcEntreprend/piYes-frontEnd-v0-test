// components/piyes/screens/pin-screen.tsx

 'use client'

 import { useEffect, useState } from 'react'
 import { useToast } from '../toast'
 import { useNav } from '../navigation'
 import { currentUser } from '@/lib/data/user'
 import { X, Lock } from 'lucide-react'

 type PinScreenMode = 'login' | 'register' | 'change'

 export function PinScreen({
   mode = 'login',
   onPinValid,
   onPinCancel,
 }: {
   mode: PinScreenMode
   onPinValid: (pin: string) => void
   onPinCancel: () => void
 }) {
   const { push, replace } = useNav()
   const { showToast } = useToast()
   const [pin, setPin] = useState('')
   const [attempts, setAttempts] = useState(0)
   const maxAttempts = 3

   useEffect(() => {
     setPin('')
     setAttempts(0)
   }, [mode])

   const handleInput = (value: string) => {
     setPin(value.trim())
   }

   const verifyPin = async (enteredPin: string) => {
     if (!currentUser.pinHash) {
       showToast('Aucun PIN enregistré.', 'error')
       return false
     }
     // Mock verification — en production : backend / compare hash
     const isValid = enteredPin === '1234' // TODO: compare avec hash déchiffré
     if (isValid) {
       setAttempts(0)
       return true
     }
     setAttempts((n) => n + 1)
     if (attempts + 1 >= maxAttempts) {
       showToast('Trop d\'essais échoués. Réessayez plus tard.', 'error')
       setPin('')
       setAttempts(0)
       return false
     }
     showToast(`Mauvais PIN. Il reste ${maxAttempts - attempts - 1} essai(s).`, 'error')
     setPin('')
     return false
   }

   return (
     <div
       className="fixed inset-0 z-50 flex items-center justify-center p-2"
       onClick={onPinCancel}
     >
       <div
         className="bg-card rounded-3xl w-full max-w-md p-6 shadow-2xl"
       >
         <div className="flex items-center justify-between mb-4">
           <span className="text-lg font-medium">
             {mode === 'login'
               ? 'Connexion par PIN'
               : mode === 'register'
               ? 'Créer un PIN'
               : 'Changer votre PIN'}
           </span>
           <button
             type="button"
             onClick={onPinCancel}
             className="p-2 rounded-lg hover:bg-secondary"
             aria-label="Fermer"
           >
             <X className="size-4" strokeWidth={2} />
           </button>
         </div>

         <p className="mb-4 text-sm text-muted-foreground">
           {mode === 'login'
             ? 'Entrez votre code PIN à 4 chiffres'
             : mode === 'register'
             ? 'Choisissez un code PIN à 4 chiffres pour sécuriser votre compte'
             : 'Entrez votre ancien PIN'}
         </p>

         {/* Input PIN */}
         <div className="mb-6">
           <input
             ref={null}
             value={pin}
             onChange={(e) => handleInput(e.target.value)}
             placeholder="____"
             className="w-full text-center text-6xl font-bold rounded-2xl bg-neutral-900/50 border border-border/70 focus:outline-none focus:ring-2 focus:ring-primary/30 p-4 text-primary"
             type="password"
           />
         </div>

         {/* Error state */}
         {attempts > 0 && (
           <p className="mb-4 text-sm text-destructive">
             Mauvais PIN. Il reste {maxAttempts - attempts} essai(s).
           </p>
         )}

         {/* Footer actions */}
         <div className="flex gap-3 pt-4">
           <button
             type="button"
             onClick={() => onPinCancel()}
             className="flex-1 h-12 rounded-2xl border border-border/70 bg-neutral-900 text-sm font-medium hover:bg-secondary transition-colors">
             Annuler
           </button>
           <button
             type="button"
             onClick={() => {
               if (pin.length === 4) {
                 verifyPin(pin).then((valid) => {
                   if (valid) onPinValid(pin)
                 })
               }
             }}
             className="flex-1 h-12 rounded-2xl bg-primary text-primary-foreground font-medium transition-colors hover:bg-primary/90 disabled:opacity-60 disabled:pointer-events-none">
             {pin.length === 4 ? 'Valider' : 'Saisir le PIN'}
           </button>
         </div>
       </div>
     </div>
   )
 }