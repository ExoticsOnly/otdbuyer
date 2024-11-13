import React, { Suspense } from "react";
import InvitedSignin from "@/components/Auth/InvitedSignin";
import Loader from "@/components/Common/PreLoader";

const InvitedSigninPage = () => {
	return (
		<Suspense fallback={<Loader />}>
			<main className='pt-[150px]'>
				<InvitedSignin />
			</main>
		</Suspense>
	);
};

export default InvitedSigninPage;
