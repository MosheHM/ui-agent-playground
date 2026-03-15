"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export interface FormField {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "select" | "radio";
  required?: boolean;
  options?: string[];
}

export interface FormStep {
  id: string;
  title: string;
  fields: FormField[];
}

export interface FormWizardProps {
  title: string;
  steps: FormStep[];
}

export function FormWizard({ title, steps }: FormWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const isLastDataStep = currentStep === steps.length - 2;
  const isSummaryStep = currentStep === steps.length - 1;
  const step = steps[currentStep];

  const setValue = (name: string, value: string) =>
    setFormData((prev) => ({ ...prev, [name]: value }));

  const canProceed = () => {
    if (isSummaryStep) return true;
    return step.fields
      .filter((f) => f.required)
      .every((f) => formData[f.name]?.trim());
  };

  const handleNext = () => {
    if (isSummaryStep) { setSubmitted(true); return; }
    setCurrentStep((s) => Math.min(s + 1, steps.length - 1));
  };

  if (submitted) {
    return (
      <div className="rounded-2xl bg-gray-900 border border-gray-700 shadow-2xl w-full max-w-lg p-10 flex flex-col items-center gap-4">
        <div className="text-5xl">🎉</div>
        <h3 className="text-white text-2xl font-bold">All done!</h3>
        <p className="text-gray-400 text-sm text-center">
          Your submission has been received. We'll be in touch shortly.
        </p>
        <button
          onClick={() => { setSubmitted(false); setCurrentStep(0); setFormData({}); }}
          className="mt-2 text-sm text-indigo-400 hover:text-indigo-300 underline"
        >
          Start over
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-gray-900 border border-gray-700 shadow-2xl w-full max-w-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-900 to-violet-900 px-6 py-5">
        <h2 className="text-white font-bold text-lg">{title}</h2>
        <div className="flex items-center gap-2 mt-3">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2">
              <div
                className={cn(
                  "w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center",
                  i < currentStep ? "bg-green-500 text-white" :
                  i === currentStep ? "bg-white text-indigo-900" :
                  "bg-white/20 text-white/50"
                )}
              >
                {i < currentStep ? "✓" : i + 1}
              </div>
              {i < steps.length - 1 && (
                <div className={cn("flex-1 h-0.5 w-8", i < currentStep ? "bg-green-500" : "bg-white/20")} />
              )}
            </div>
          ))}
        </div>
        <p className="text-white/70 text-xs mt-2">{step.title}</p>
      </div>

      {/* Fields */}
      <div className="p-6 space-y-4 min-h-[200px]">
        {isSummaryStep ? (
          <div className="space-y-2">
            <p className="text-gray-300 text-sm font-medium mb-3">Review your information:</p>
            {Object.entries(formData).map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm">
                <span className="text-gray-400 capitalize">{k.replace(/([A-Z])/g, " $1")}</span>
                <span className="text-white font-medium">{v}</span>
              </div>
            ))}
            {Object.keys(formData).length === 0 && (
              <p className="text-gray-500 text-sm italic">No data entered.</p>
            )}
          </div>
        ) : (
          step.fields.map((field) => (
            <div key={field.name}>
              <label className="block text-gray-300 text-sm mb-1.5">
                {field.label}
                {field.required && <span className="text-red-400 ml-1">*</span>}
              </label>

              {field.type === "select" ? (
                <select
                  className="w-full bg-gray-800 border border-gray-600 text-gray-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={formData[field.name] || ""}
                  onChange={(e) => setValue(field.name, e.target.value)}
                >
                  <option value="">Select…</option>
                  {field.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : field.type === "radio" ? (
                <div className="space-y-2">
                  {field.options?.map((o) => (
                    <label key={o} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name={field.name}
                        value={o}
                        checked={formData[field.name] === o}
                        onChange={() => setValue(field.name, o)}
                        className="accent-indigo-500"
                      />
                      <span className="text-gray-300 text-sm">{o}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <input
                  type={field.type}
                  className="w-full bg-gray-800 border border-gray-600 text-gray-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder={field.label}
                  value={formData[field.name] || ""}
                  onChange={(e) => setValue(field.name, e.target.value)}
                />
              )}
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="px-6 pb-6 flex justify-between">
        <button
          onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
          disabled={currentStep === 0}
          className="text-sm text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
        >
          ← Back
        </button>
        <button
          onClick={handleNext}
          disabled={!canProceed()}
          className="text-sm bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg px-5 py-2 font-medium transition-colors"
        >
          {isSummaryStep ? "Submit 🚀" : "Continue →"}
        </button>
      </div>
    </div>
  );
}
