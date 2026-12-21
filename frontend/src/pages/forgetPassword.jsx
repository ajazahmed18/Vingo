import axios from 'axios';
import { useState } from 'react';
import { IoMdArrowRoundBack } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import { serverUrl } from "../App.jsx";

const getRequestErrorMessage = (error, fallback) => {
    if (error.response) {
        return error.response.data?.message || `Server returned error ${error.response.status}.`;
    }
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
        return "The server took too long to respond. Please try again.";
    }
    if (error.request) {
        return "Could not reach the server. Please try again.";
    }
    return fallback;
};

function ForgetPassword() {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [err, setErr] = useState("");
    const [notice, setNotice] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    const handleSendOtp = async (e) => {
        e?.preventDefault();
        if (isSubmitting) return;

        setIsSubmitting(true);
        setErr("");
        setNotice("");
        try {
            await axios.post(
                `${serverUrl}/api/auth/send-otp`,
                { email: email.trim() },
                { withCredentials: true, timeout: 90_000 }
            );
            setNotice("OTP sent. Check your inbox and spam folder.");
            setStep(2);
        } catch (error) {
            console.error("Send OTP failed:", error);
            setErr(getRequestErrorMessage(error, "Failed to send OTP."));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        setIsSubmitting(true);
        setErr("");
        setNotice("");
        try {
            await axios.post(
                `${serverUrl}/api/auth/verify-otp`,
                { email, otp },
                { withCredentials: true }
            );
            setNotice("OTP verified. Set your new password.");
            setStep(3);
        } catch (error) {
            console.error("OTP verification failed:", error);
            setErr(getRequestErrorMessage(error, "OTP verification failed."));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            setErr("Passwords do not match");
            return;
        }

        if (isSubmitting) return;

        setIsSubmitting(true);
        setErr("");
        setNotice("");
        try {
            await axios.post(
                `${serverUrl}/api/auth/reset-password`,
                { email, newPassword },
                { withCredentials: true }
            );
            navigate("/signin");
        } catch (error) {
            console.error("Password reset failed:", error);
            setErr(getRequestErrorMessage(error, "Password reset failed."));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className='flex w-full items-center justify-center min-h-screen p-4 bg-[#fff9f6]'>
            <div className='bg-white rounded-xl shadow-lg w-full max-w-md p-8 border border-[#6f4e4e]'>

                <div className='flex items-center mb-4'>
                    <IoMdArrowRoundBack
                        size={30}
                        className='text-2xl text-[#ff4d2d] cursor-pointer'
                        onClick={() => navigate("/signin")}
                    />
                    <h1 className='text-2xl font-bold mb-2 ml-2 text-[#ff4d2d]'>
                        Forget Password
                    </h1>
                </div>

                {/* Step 1 - Email */}
                {step === 1 && (
                    <form onSubmit={handleSendOtp}>
                        <div className="mb-6">
                            <label
                                htmlFor="email"
                                className="block text-gray-700 font-medium mb-1"
                            >
                                Email
                            </label>

                            <input
                                id="email"
                                type="email"
                                className="w-full border border-gray-500 rounded-lg px-3 py-2 focus:outline-none"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full font-semibold py-2 rounded-lg transition duration-200 bg-[#ff4d2d] text-white hover:bg-[#e64323] cursor-pointer disabled:opacity-60"
                        >
                            {isSubmitting ? "Sending OTP..." : "Send OTP"}
                        </button>
                    </form>
                )}

                {/* Step 2 - OTP */}
                {step === 2 && (
                    <form onSubmit={handleVerifyOtp}>
                        <div className="mb-6">
                            <label
                                htmlFor="otp"
                                className="block text-gray-700 font-medium mb-1"
                            >
                                OTP
                            </label>

                            <input
                                id="otp"
                                type="text"
                                className="w-full border border-gray-500 rounded-lg px-3 py-2 focus:outline-none"
                                placeholder="Enter OTP"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))}
                                required
                                inputMode="numeric"
                                pattern="[0-9]{4}"
                                minLength={4}
                                maxLength={4}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full font-semibold py-2 rounded-lg transition duration-200 bg-[#ff4d2d] text-white hover:bg-[#e64323] cursor-pointer disabled:opacity-60"
                        >
                            {isSubmitting ? "Verifying OTP..." : "Verify OTP"}
                        </button>
                        <button
                            type="button"
                            onClick={() => handleSendOtp()}
                            disabled={isSubmitting}
                            className="w-full mt-3 text-[#ff4d2d] disabled:opacity-60"
                        >
                            Resend OTP
                        </button>
                    </form>
                )}

                {/* Step 3 - Reset Password */}
                {step === 3 && (
                    <form onSubmit={handleResetPassword}>
                        <div className="mb-6">
                            <label
                                htmlFor="newPassword"
                                className="block text-gray-700 font-medium mb-1"
                            >
                                New Password
                            </label>

                            <input
                                id="newPassword"
                                type="password"
                                className="w-full border border-gray-500 rounded-lg px-3 py-2 focus:outline-none"
                                placeholder="Enter new password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>

                        <div className="mb-6">
                            <label
                                htmlFor="confirmPassword"
                                className="block text-gray-700 font-medium mb-1"
                            >
                                Confirm Password
                            </label>

                            <input
                                id="confirmPassword"
                                type="password"
                                className="w-full border border-gray-500 rounded-lg px-3 py-2 focus:outline-none"
                                placeholder="Confirm new password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full font-semibold py-2 rounded-lg transition duration-200 bg-[#ff4d2d] text-white hover:bg-[#e64323] cursor-pointer disabled:opacity-60"
                        >
                            {isSubmitting ? "Updating password..." : "Reset Password"}
                        </button>
                    </form>
                )}

                {/* Error Message */}
                {err && (
                    <p className="text-red-500 mt-3 text-sm">
                        *{err}
                    </p>
                )}
                {notice && (
                    <p className="text-green-700 mt-3 text-sm" role="status">
                        {notice}
                    </p>
                )}

            </div>
        </div>
    );
}

export default ForgetPassword;
