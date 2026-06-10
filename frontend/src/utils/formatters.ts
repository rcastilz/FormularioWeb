export const formatNumberString = (value: any, forceDecimals = false): string => {
  if (value === null || value === undefined) return '';
  if (!value && value !== 0 && value !== '0') return '';
  let str = value.toString();
  
  // Convert standard decimals (1234.56) to comma (1234,56)
  if (str.split('.').length === 2 && !str.includes(',')) {
     str = str.replace('.', ',');
  }
  
  // Clean all characters except numbers, commas, dots, minus
  let clean = str.replace(/[^0-9,\.-]/g, '');
  
  // Check negative
  let isNegative = clean.startsWith('-');
  clean = clean.replace(/-/g, '');
  
  let parts = clean.split(',');
  
  // Remove dots from integer part to reconstruct it
  let intPart = parts[0].replace(/\./g, '');
  
  // Add thousands separator (dots)
  intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  
  let result = intPart;
  
  if (parts.length > 1) {
    let decPart = parts[1].replace(/\./g, '');
    decPart = decPart.substring(0, 2); // Max 2 decimals
    if (forceDecimals) {
        decPart = decPart.padEnd(2, '0');
    }
    result += ',' + decPart;
  } else if (forceDecimals && clean.length > 0) {
    result += ',00';
  }
  
  return isNegative ? '-' + result : result;
};
