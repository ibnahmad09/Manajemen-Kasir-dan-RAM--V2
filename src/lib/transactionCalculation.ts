import { applyRounding } from './utils';
import { WeighingTransaction, RoundingMode } from '../types';

export interface CalculationInput {
  grossWeight: number;
  tareWeight: number;
  hasDeduction: boolean;
  deductionPercentage: number;
  palmPricePerKg: number;
  hasSorting: boolean;
  sortingWeight: number;
  sortingPricePerKg: number;
  previousDebtAmount: number;
  debtPaidAmount: number;
  roundingMode: RoundingMode;
}

export function calculateTransaction(input: CalculationInput): Partial<WeighingTransaction> {
  const initialWeight = input.grossWeight - input.tareWeight;
  
  let deductionWeight = 0;
  if (input.hasDeduction) {
    deductionWeight = initialWeight * (input.deductionPercentage / 100);
  }
  
  const netWeight = initialWeight - deductionWeight;
  const palmTotalAmount = netWeight * input.palmPricePerKg;
  
  let sortingTotalAmount = 0;
  if (input.hasSorting) {
    sortingTotalAmount = input.sortingWeight * input.sortingPricePerKg;
  }
  
  const grossTotalAmount = palmTotalAmount + sortingTotalAmount;
  
  // Debt logic: debtPaidAmount is manual input but constrained
  const remainingDebtAmount = input.previousDebtAmount - input.debtPaidAmount;
  const finalPaidAmountRaw = grossTotalAmount - input.debtPaidAmount;
  
  const finalPaidAmountRounded = applyRounding(finalPaidAmountRaw, input.roundingMode);

  return {
    initialWeight,
    deductionWeight,
    netWeight,
    palmTotalAmount,
    sortingTotalAmount,
    grossTotalAmount,
    remainingDebtAmount,
    finalPaidAmount: finalPaidAmountRaw,
    finalPaidAmountRounded,
  };
}
