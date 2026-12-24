import { Look } from "./Look";

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <Look token={token} />;
}
