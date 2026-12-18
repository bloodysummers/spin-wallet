export const formatMoney = (amount: number): string => {
  const locale = 'es-MX',
    currency = 'MXN',
    minimumFractionDigits = 2,
    maximumFractionDigits = 2

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(amount)
}
