import type { ComputedRef, InjectionKey } from 'vue'

export type StepStatus = 'wait' | 'process' | 'finish' | 'success' | 'error'

export interface StepsContext {
  active: ComputedRef<number>
  direction: ComputedRef<'horizontal' | 'vertical'>
  clickable: ComputedRef<boolean>
  statusOf: (index: number) => StepStatus
  go: (index: number) => void
}

export const STEPS_CONTEXT_KEY: InjectionKey<StepsContext> = Symbol('cgx-steps')

let stepSeed = 0
export const nextStepIndex = () => stepSeed++
export const resetStepIndex = () => {
  stepSeed = 0
}
