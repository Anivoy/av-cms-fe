import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignUpForm from "../../components/auth/SignUpForm";

export default function SignUp() {
  return (
    <>
      <PageMeta
        title="Sign Up - Anivoy Admin"
        description="Sign up page for Anivoy Admin"
      />
      <AuthLayout>
        <SignUpForm />
      </AuthLayout>
    </>
  );
}
