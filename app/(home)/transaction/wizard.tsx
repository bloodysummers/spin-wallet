'use client'

import ContactStep from './contact-step'
import NewContactStep from './new-contact-step'
import AmountStep from './amount-step'
import SummaryStep from './summary-step'
import ConfirmationStep from './confirmation-step'
import { useRouter, useSearchParams } from 'next/navigation'

export type Step =
  'contact' | 'new-contact' | 'amount' | 'summary' | 'confirmation'

export type StepProps = {
  contactId: string | undefined
  amount: number
  operation: string | undefined
  goToStep: (nextStep: Step, newParams?: Record<string, string>) => void
}

const wizardSteps: Record<string, React.ComponentType<StepProps>> = {
  contact: ContactStep,
  'new-contact': NewContactStep,
  amount: AmountStep,
  summary: SummaryStep,
  confirmation: ConfirmationStep,
}

export default function Wizard() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const currentStep = (searchParams.get('step') as Step) || 'contact'
  const contactId = searchParams.get('contact') || undefined
  const amount = Number(searchParams.get('amount')) || 0
  const operation = searchParams.get('operation') || undefined

  const goToStep = (nextStep: Step, newParams?: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('step', String(nextStep))

    if (newParams) {
      Object.entries(newParams).forEach(([k, v]) => params.set(k, v))
    }

    router.push(`?${params.toString()}`)
  }

  const StepComponent = wizardSteps[currentStep] ?? wizardSteps.contact

  return (
    <StepComponent
      contactId={contactId}
      amount={amount}
      operation={operation}
      goToStep={goToStep}
    />
  )
}
