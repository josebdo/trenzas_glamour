'use client'

import { useState } from 'react'
import { StepService } from './step-service'
import { StepEmployee } from './step-employee'
import { StepDate } from './step-date'
import { StepTime } from './step-time'
import { StepConfirm } from './step-confirm'
import type { Service, ServiceCategory, Employee } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'

const STEPS = ['Servicio', 'Estilista', 'Fecha', 'Hora', 'Confirmar']

export function BookingWizard({
  services,
  categories,
  employees,
  preselectedServiceId,
  clientName,
}: {
  services: (Service & { category: ServiceCategory })[]
  categories: ServiceCategory[]
  employees: Employee[]
  preselectedServiceId?: string
  clientName: string
}) {
  const [step, setStep] = useState(0)
  const [selectedService, setSelectedService] = useState<Service | null>(
    preselectedServiceId ? services.find((s) => s.id === preselectedServiceId) || null : null,
  )
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [selectedDate, setSelectedDate] = useState<string>('')
  const [selectedTime, setSelectedTime] = useState<string>('')

  // Auto-advance if service was preselected
  const initialStep = preselectedServiceId && selectedService ? 1 : 0

  const [currentStep, setCurrentStep] = useState(initialStep)

  const goNext = () => setCurrentStep((s) => Math.min(s + 1, STEPS.length - 1))
  const goBack = () => setCurrentStep((s) => Math.max(s - 1, 0))

  return (
    <div className="mt-10">
      {/* Step indicators */}
      <div className="flex items-center justify-center gap-1">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors',
                  i < currentStep && 'bg-primary text-primary-foreground',
                  i === currentStep && 'bg-primary text-primary-foreground ring-2 ring-primary/30 ring-offset-2 ring-offset-background',
                  i > currentStep && 'bg-muted text-muted-foreground',
                )}
              >
                {i < currentStep ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span className="mt-1.5 hidden text-xs text-muted-foreground sm:block">
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  'mx-2 h-px w-8 sm:w-12',
                  i < currentStep ? 'bg-primary' : 'bg-border',
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="mt-10">
        {currentStep === 0 && (
          <StepService
            services={services}
            categories={categories}
            selected={selectedService}
            onSelect={(s) => {
              setSelectedService(s)
              setSelectedEmployee(null)
              setSelectedDate('')
              setSelectedTime('')
              goNext()
            }}
          />
        )}
        {currentStep === 1 && selectedService && (
          <StepEmployee
            serviceId={selectedService.id}
            employees={employees}
            selected={selectedEmployee}
            onSelect={(e) => {
              setSelectedEmployee(e)
              setSelectedDate('')
              setSelectedTime('')
              goNext()
            }}
            onBack={goBack}
          />
        )}
        {currentStep === 2 && selectedEmployee && (
          <StepDate
            selected={selectedDate}
            onSelect={(d) => {
              setSelectedDate(d)
              setSelectedTime('')
              goNext()
            }}
            onBack={goBack}
          />
        )}
        {currentStep === 3 && selectedService && selectedEmployee && selectedDate && (
          <StepTime
            employeeId={selectedEmployee.id}
            date={selectedDate}
            durationMinutes={selectedService.duration_minutes}
            selected={selectedTime}
            onSelect={(t) => {
              setSelectedTime(t)
              goNext()
            }}
            onBack={goBack}
          />
        )}
        {currentStep === 4 && selectedService && selectedEmployee && selectedDate && selectedTime && (
          <StepConfirm
            service={selectedService}
            employee={selectedEmployee}
            date={selectedDate}
            time={selectedTime}
            clientName={clientName}
            onBack={goBack}
          />
        )}
      </div>
    </div>
  )
}
