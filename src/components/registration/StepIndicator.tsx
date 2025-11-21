import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
  isHindu?: boolean;
}

export function StepIndicator({ steps, currentStep, isHindu }: StepIndicatorProps) {
  // Filter out Horoscope step if not Hindu
  const displaySteps = isHindu ? steps : steps.filter((_, index) => index !== 7);
  
  return (
    <div className="w-full py-6">
      <div className="flex items-center justify-between relative">
        {/* Progress line */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-muted">
          <div 
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${(currentStep / (displaySteps.length - 1)) * 100}%` }}
          />
        </div>

        {/* Step indicators */}
        {displaySteps.map((step, index) => {
          const actualIndex = isHindu ? index : (index < 7 ? index : index + 1);
          const isActive = actualIndex === currentStep;
          const isCompleted = actualIndex < currentStep;
          
          return (
            <div key={index} className="flex flex-col items-center relative z-10">
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 bg-background",
                  isCompleted && "border-primary bg-primary text-primary-foreground",
                  isActive && "border-primary bg-background text-primary",
                  !isActive && !isCompleted && "border-muted-foreground/30 text-muted-foreground"
                )}
              >
                {isCompleted ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <span className="text-sm font-semibold">{index + 1}</span>
                )}
              </div>
              <p className={cn(
                "text-xs mt-2 text-center max-w-[80px] hidden md:block",
                isActive && "font-semibold text-primary",
                isCompleted && "text-primary",
                !isActive && !isCompleted && "text-muted-foreground"
              )}>
                {step}
              </p>
            </div>
          );
        })}
      </div>

      {/* Mobile: Show current step name */}
      <div className="md:hidden text-center mt-4">
        <p className="text-sm font-semibold text-primary">
          Step {currentStep + 1}: {displaySteps[currentStep] || 'Complete'}
        </p>
      </div>
    </div>
  );
}
