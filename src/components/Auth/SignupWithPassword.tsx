import React, { useState } from "react";
import FormButton from "@/components/Common/Dashboard/FormButton";
import InputGroup from "@/components/Common/Dashboard/InputGroup";
import toast from "react-hot-toast";
import axios from "axios";
import Loader from "../Common/Loader";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { integrations, messages } from "../../../integrations.config";

const SignupWithPassword = () => {
	const [data, setData] = useState({
		firstName: "",
		lastName: "",
		email: "",
		password: "",
	});

	const [loading, setLoading] = useState(false);
	const { firstName, lastName, email, password } = data;

	const router = useRouter();

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setData({
			...data,
			[e.target.name]: e.target.value,
		});
	};

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		if (!integrations.isAuthEnabled) {
			return toast.error(messages.auth);
		}

		if (!firstName.trim() || !lastName.trim() || !email || !password) {
			return toast.error("Please fill in all fields!");
		}

		setLoading(true);

		try {
			// Combine first name and last name with space
			const fullName = `${firstName.trim()} ${lastName.trim()}`;

			const res = await axios.post("/api/user/register", {
				name: fullName,
				email,
				password,
			});

			if (res.status === 200) {
				toast.success("User has been registered");
				setData({
					firstName: "",
					lastName: "",
					email: "",
					password: "",
				});
				setLoading(false);

				// Sign in with combined name
				signIn("credentials", {
					name: fullName,
					email,
					password,
					redirect: false
				}).then((callback) => {
					if (callback?.error) {
						toast.error(callback.error);
						setLoading(false);
					}

					if (callback?.ok && !callback?.error) {
						setLoading(false);
						router.push("/admin");
					}
				});
			} else {
				toast.error(res.data);
				setLoading(false);
			}
		} catch (error: any) {
			toast.error(error.response.data);
			setLoading(false);
			return;
		}
	};

	return (
		<form onSubmit={handleSubmit}>
			<div className='mb-2 space-y-4'>
				{/* First Name and Last Name in a row */}
				<InputGroup
					label='First Name'
					placeholder='Enter your first name'
					maxlength='20'
					type='text'
					name='firstName'
					required
					height='50px'
					handleChange={handleChange}
					value={firstName}
				/>

				<InputGroup
					label='Last Name'
					placeholder='Enter your last name'
					maxlength='20'
					type='text'
					name='lastName'
					required
					height='50px'
					handleChange={handleChange}
					value={lastName}
				/>

				<InputGroup
					label='Email'
					placeholder='Enter your email'
					type='email'
					name='email'
					required
					height='50px'
					handleChange={handleChange}
					value={email}
				/>

				<InputGroup
					label='Password'
					placeholder='Enter your password'
					type='password'
					name='password'
					required
					height='50px'
					handleChange={handleChange}
					value={password}
				/>

				<FormButton height='50px'>
					Sign Up {loading && <Loader style='border-white dark:border-dark' />}
				</FormButton>
			</div>
		</form>
	);
};

export default SignupWithPassword;
