export const contractAmountScale = 12;
export const contractAmountPattern = new RegExp(`^\\d{1,30}(?:\\.\\d{1,${contractAmountScale}})?$`);
