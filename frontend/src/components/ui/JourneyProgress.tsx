interface JourneyProgressProps {
  currentStep: 1 | 2 | 3;
  labels: [string, string, string];
}

export function JourneyProgress({ currentStep, labels }: JourneyProgressProps) {
  return (
    <nav aria-label="Scheme finder progress">
      <ol className="flex list-none m-0 p-0">
        {labels.map((label, index) => {
          const number = index + 1;
          const isComplete = number < currentStep;
          const isCurrent = number === currentStep;
          return (
            <li key={label} className="relative flex-1 min-w-0 flex flex-col items-center gap-1.5 text-center">
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-1/2 top-3.5 h-0.5 ${number <= currentStep ? "bg-[#168447]" : "bg-[#D9E1DD]"}`}
                />
              )}
              {index < labels.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`absolute left-1/2 right-0 top-3.5 h-0.5 ${number < currentStep ? "bg-[#168447]" : "bg-[#D9E1DD]"}`}
                />
              )}
              <span
                aria-current={isCurrent ? "step" : undefined}
                className={`relative z-10 inline-flex w-7 h-7 items-center justify-center rounded-full border text-xs font-bold ${
                  isCurrent || isComplete
                    ? "bg-[#168447] border-[#168447] text-white"
                    : "bg-white border-[#C7D1CC] text-[#59636D]"
                }`}
              >
                {number}
              </span>
              <span className={`text-[11px] sm:text-xs font-semibold leading-tight ${isCurrent ? "text-[#20283A]" : "text-[#69737D]"}`}>
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
