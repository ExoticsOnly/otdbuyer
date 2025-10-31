export async function getIndividualListing({ id }: { id: string }) {
  try {
    const response = await fetch(
      process.env.NEXT_PUBLIC_DEALER_URL +
        `listing?id=${id}`
    );

    console.log({ response })

    console.log("=========================")

    const res = await response.json()

    console.log({ res })

    return res
  } catch (err) {
    console.error(err)
  }
}
