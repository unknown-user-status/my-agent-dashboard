export const dynamic = "force-dynamic";

import { getProviders } from "./actions";
import { ProvidersClient } from "./providers-client";

export default async function ProvidersPage() {
  const providers = await getProviders();
  return <ProvidersClient providers={providers} />;
}
