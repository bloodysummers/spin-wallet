export const formatPhone = (phone: string): string =>
  /^\d{10}$/.test(phone)
    ? `${phone.slice(0, 2)} ${phone.slice(2, 6)} ${phone.slice(6)}`
    : phone
