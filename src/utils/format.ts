const formatCurrency = (value: number, currency = "USD", locale = "en-US") => {
  const formattedValue = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(value);

  return formattedValue;
};

const formatDate = (dateParam: string) => {
  const date = new Date(dateParam);
  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
  };

  return new Intl.DateTimeFormat("en-US", options).format(date);
};

export { formatCurrency, formatDate };
