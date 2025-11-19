const formatCurrency = (value: number, currency = "USD", locale = "en-US") => {
  const formattedValue = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(value);

  return formattedValue;
};

const isValidDate = (dateString: string): boolean => {
  if (!dateString) return false;
  const timestamp = Date.parse(dateString);
  return !isNaN(timestamp);
};

const formatDate = (dateParam: string) => {
  if (!isValidDate(dateParam)) {
    return "N/A";
  }

  const date = new Date(dateParam);
  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
  };

  return new Intl.DateTimeFormat("en-US", options).format(date);
};


export { formatCurrency, formatDate };
