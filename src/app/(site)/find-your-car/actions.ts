export async function getListings({ page = 1, pageSize = 10 }) {
  const res = await fetch(
    process.env.NEXT_PUBLIC_DEALER_URL +
      `listings?${new URLSearchParams({ page, pageSize }).toString()}`
  );
  console.log(res);

  if (!res.ok) {
    return [];
  }

  const data = await res.json();
  console.log({ data });
  return data;
}
