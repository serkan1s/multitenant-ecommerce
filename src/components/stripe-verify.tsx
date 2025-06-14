import { Button, Link } from "@payloadcms/ui";

interface Props {}
export const StripeVerify = ({}: Props) => {
  return (
    <Link href="/stripe-verify">
      <Button> Verify Account</Button>
    </Link>
  );
};
