export async function getListings({ searchParams }: { searchParams: Record<string, string> }) {
  try {
    const res = await fetch(
      process.env.NEXT_PUBLIC_DEALER_URL +
        `listings?${new URLSearchParams({ ...searchParams }).toString()}`
    );

    console.log({ res })

    if (!res.ok) {
      return [];
    }

    const data = await res.json();
    console.log({data})
    return data;
  } catch (err) {
    console.error(err)
  }
}
